import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

export interface LocalServer {
  url: string;
  /** 지금까지 실제로 도착한 요청 수 */
  hits: () => number;
  close: () => Promise<void>;
}

/**
 * 실제로 응답하는 서버 — 차단이 정말 막는지 보려면 **막지 않으면 성공할** 상대가 필요하다.
 * 없는 주소로 확인하면 차단이 사라져도 연결 실패로 똑같이 통과한다.
 */
export async function startLocalServer(): Promise<LocalServer> {
  let hits = 0;
  const server = createServer((_request, response) => {
    hits += 1;
    response.setHeader("Access-Control-Allow-Origin", "*");
    response.end("도착했다");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;

  return {
    url: `http://127.0.0.1:${port}/`,
    hits: () => hits,
    close: () =>
      new Promise((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      ),
  };
}
