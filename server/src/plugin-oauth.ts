import { McpOAuthAuthorizationRequiredError, McpOAuthProvider, authorizeMcp, parseWwwAuthenticate, type McpOAuthState, type McpOAuthStateStore, type OAuthChallenge, type OAuthClientMetadataDocument, type OAuthClientProvider } from "@earendil-works/pi-mcp/oauth";
import type { AuthProvider, McpFetch } from "@earendil-works/pi-mcp";
import { t } from "../../shared/i18n.ts";
import { readSecrets, writeSecret } from "./secrets.ts";

export interface PluginOAuthConfig { clientId?: string; clientSecret?: string; scope?: string; authServerMetadataUrl?: string; authorizationParams?: Record<string, string> }
interface OAuthTarget { home: string; id: string; service: string; url: string; config: PluginOAuthConfig }
interface Pending extends OAuthTarget { redirect: string; challenge?: OAuthChallenge; expires: number; document?: OAuthClientMetadataDocument }
// 登录中的状态写进密钥文件：用户在授权页时 Hob 重启了，回来照样能完成
const pendingKey = (target: OAuthTarget) => `plugin:${target.id}:oauth-pending:${target.service}`;
function savePending(state: string, entry: Pending): void { writeSecret(entry.home, pendingKey(entry), JSON.stringify({ state, ...entry })); }
function findPending(state: string, home: string): Pending | undefined {
  for (const [key, raw] of Object.entries(readSecrets(home))) {
    if (!key.includes(":oauth-pending:") || !raw) continue;
    const entry = JSON.parse(raw) as Pending & { state: string };
    if (entry.state === state) return entry;
  }
  return undefined;
}
const challenges = new Map<string, OAuthChallenge>();
const targetKey = (target: OAuthTarget) => `plugin:${target.id}:oauth:${target.service}`;
const reloginKey = (target: OAuthTarget) => `plugin:${target.id}:relogin:${target.service}`;
const challengeKey = (target: OAuthTarget) => JSON.stringify([target.home, target.id, target.service, target.url]);

function storage(target: OAuthTarget): McpOAuthStateStore {
  return {
    load: () => {
      const raw = readSecrets(target.home)[targetKey(target)];
      if (!raw) return undefined;
      const state = JSON.parse(raw) as McpOAuthState;
      return state.serverUrl === String(new URL(target.url)) ? state : undefined;
    },
    save: (state) => writeSecret(target.home, targetKey(target), JSON.stringify(state)),
  };
}
const CALLBACK_PATH = "/api/plugins/oauth/callback";
const CLIENT_PATH = "/api/plugins/oauth/client.json";
/**
 * 有的服务不接受自动登记，client_id 要写成一个网址，它自己来读这份资料，核对名称和回调地址。
 * 每个 Hob 用自己的地址，base 是用户打开 Hob 的地址；不登录也能读，里面只有公开的内容。
 */
export function pluginOAuthClient(request: Request, base: string | undefined): Response | undefined {
  if (!base || request.method !== "GET" || new URL(request.url).pathname !== CLIENT_PATH) return undefined;
  return Response.json({ client_id: base + CLIENT_PATH, client_name: "Hob", client_uri: base, redirect_uris: [base + CALLBACK_PATH], grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none" });
}
function provider(target: OAuthTarget, redirect: string, onRedirect: (url: URL) => void, clientMetadataDocument?: OAuthClientProvider["clientMetadataDocument"]): McpOAuthProvider {
  return new McpOAuthProvider({ clientMetadataDocument, serverUrl: target.url, redirectUrl: redirect, clientMetadata: { client_name: "Hob", ...(target.config.scope ? { scope: target.config.scope } : {}) }, clientId: target.config.clientId, clientSecret: target.config.clientSecret, store: storage(target), onRedirect });
}
function flowOptions(target: OAuthTarget, challenge?: OAuthChallenge) {
  return { serverUrl: target.url, ...(target.config.scope ?? challenge?.scope ? { scope: target.config.scope ?? challenge?.scope } : {}), ...(challenge?.resourceMetadataUrl ? { resourceMetadataUrl: challenge.resourceMetadataUrl } : {}), ...(target.config.authServerMetadataUrl ? { authorizationServerMetadataUrl: new URL(target.config.authServerMetadataUrl) } : {}) };
}
export function pluginOAuthLoggedIn(target: OAuthTarget): boolean { return Boolean((storage(target).load() as McpOAuthState | undefined)?.tokens?.access_token); }
export function pluginOAuthNeedsRelogin(target: OAuthTarget): boolean { return Boolean(readSecrets(target.home)[reloginKey(target)]); }
export function disconnectPluginOAuth(target: OAuthTarget): void { writeSecret(target.home, targetKey(target), ""); writeSecret(target.home, reloginKey(target), ""); writeSecret(target.home, pendingKey(target), ""); }
export async function startPluginOAuth(target: OAuthTarget, redirect: string): Promise<{ authorizationUrl?: string; authorized?: boolean }> {
  const challenge = challenges.get(challengeKey(target));
  let authorizationUrl: URL | undefined, document: OAuthClientMetadataDocument | undefined, supported = false, refused = false;
  const client = provider(target, redirect, url => { authorizationUrl = url; }, metadata => {
    supported = metadata?.client_id_metadata_document_supported === true;
    document = undefined;
    if (!supported || (metadata?.registration_endpoint && !refused)) return undefined;
    if (!redirect.startsWith("https:")) throw new Error(t("登录此服务时，对方需要访问你的 Hob。请使用可从互联网访问的 https 地址打开 Hob，再重新连接。"));
    return document = { url: redirect.slice(0, -CALLBACK_PATH.length) + CLIENT_PATH, redirectUrl: redirect };
  });
  // 登记时写的回调地址和现在的不一样（换了域名），对方不会认，重新登记
  const known = await client.clientInformation();
  if (known && !target.config.clientId && !("redirect_uris" in known && known.redirect_uris.includes(redirect))) await client.invalidateCredentials("client");
  const authorize = () => authorizeMcp(client, { ...flowOptions(target, challenge), skipRefresh: true });
  const result = await authorize().catch(error => {
    if (!supported || document) throw error;
    refused = true; // 对方不给登记，但认资料网址
    return authorize();
  });
  if (result === "AUTHORIZED") return { authorized: true };
  if (!authorizationUrl) throw new Error("OAuth 未返回授权地址");
  for (const [key, value] of Object.entries(target.config.authorizationParams ?? {})) authorizationUrl.searchParams.set(key, value);
  const state = await client.state();
  savePending(state, { ...target, redirect, challenge, document, expires: Date.now() + 10 * 60_000 });
  return { authorizationUrl: String(authorizationUrl) };
}
/**
 * 没登录 Hob 的浏览器带着授权结果回来：从手机应用里打开的授权页没有 Hob 的登录，把结果交还给应用，由它带着自己的登录来换。
 * 这里不碰那次登录：code 要配上存在服务端的那一半才有用，不登录换不到东西。
 */
export function handBackPluginOAuth(request: Request): Response | undefined {
  const url = new URL(request.url);
  if (request.method !== "GET" || url.pathname !== CALLBACK_PATH || !url.search) return undefined;
  const app = `hob://plugin-oauth${url.search.replaceAll("&", "&amp;")}`;
  return new Response(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="refresh" content="0;url=${app}"></head><body><p><a href="${app}">${t("返回 Hob 应用")}</a></p><p>${t("此浏览器未登录 Hob。如需在网页上连接插件，请先登录 Hob，再在插件页重新点击「连接」。")}</p></body></html>`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
export function pendingPluginOAuthId(state: string, home: string): string | undefined { return findPending(state, home)?.id; }
export async function completePluginOAuth(state: string, code: string, home: string, iss?: string): Promise<{ home: string; id: string }> {
  const target = findPending(state, home);
  if (!target) throw new Error("找不到这次登录（可能已经完成过，或者在别处重新发起了登录），请回到插件页重新点「连接」");
  if (target.expires < Date.now()) { writeSecret(home, pendingKey(target), ""); throw new Error("这次登录超过 10 分钟没完成，已过期，请回到插件页重新点「连接」"); }
  const stored = await storage(target).load();
  if (stored?.oauthState !== state) throw new Error("OAuth 状态校验失败");
  const client = provider(target, target.redirect, () => {}, () => target.document);
  const result = await authorizeMcp(client, { ...flowOptions(target, target.challenge), authorizationCode: code, authorizationRedirectUrl: target.redirect, ...(iss ? { iss } : {}) });
  if (result !== "AUTHORIZED") throw new Error("OAuth 授权没有完成");
  if (target.document) await client.saveClientInformation({ client_id: target.document.url }); // 以后刷新令牌要用
  writeSecret(target.home, pendingKey(target), "");
  writeSecret(target.home, reloginKey(target), "");
  return { home: target.home, id: target.id };
}
export function pluginOAuthProvider(target: OAuthTarget): AuthProvider {
  const client = provider(target, "http://127.0.0.1/callback", () => {});
  let refreshing: Promise<void> | undefined;
  const refresh = (stale: string | undefined, fetch: McpFetch, challenge?: OAuthChallenge): Promise<void> => {
    refreshing ??= (async () => {
      const tokens = await client.tokens();
      if (stale !== undefined && tokens?.access_token !== stale) return;
      if (!tokens?.refresh_token) {
        if (tokens?.access_token) writeSecret(target.home, reloginKey(target), "1");
        throw new McpOAuthAuthorizationRequiredError();
      }
      let rejected = "";
      const recordingFetch: McpFetch = async (input, init) => {
        const response = await fetch(input, init);
        if (!response.ok) rejected = await response.clone().text();
        return response;
      };
      try {
        const result = await authorizeMcp(client, { ...flowOptions(target, challenge), fetch: recordingFetch, refreshOnly: true });
        if (result !== "AUTHORIZED") {
          const failure = new McpOAuthAuthorizationRequiredError();
          if (rejected) failure.message = rejected;
          throw failure;
        }
      } catch (error) {
        writeSecret(target.home, reloginKey(target), "1");
        if (error instanceof McpOAuthAuthorizationRequiredError) throw error;
        const failure = new McpOAuthAuthorizationRequiredError();
        failure.message = error instanceof Error ? error.message : String(error);
        throw failure;
      }
    })().finally(() => { refreshing = undefined; });
    return refreshing;
  };
  return {
    token: async () => {
      await refreshing;
      const state = await storage(target).load();
      if (state?.tokensExpireAt && state.tokensExpireAt <= Date.now() + 30_000) await refresh(state.tokens?.access_token, globalThis.fetch);
      return (await client.tokens())?.access_token;
    },
    onUnauthorized: async context => {
      const challenge = parseWwwAuthenticate(context.response.headers.get("www-authenticate"));
      challenges.set(challengeKey(target), challenge);
      if (challenge.error === "insufficient_scope") throw new McpOAuthAuthorizationRequiredError();
      await refresh(context.token, context.fetch, challenge);
    },
  };
}
