// 仅单人本地驱动。后续联网实现须先向服务端申请操作权，再用相同回合号结算。
export function localSession() {
  let token = null;
  return {
    begin() {
      if (token) return null;
      token = crypto.randomUUID();
      return token;
    },
    publish(phase, payload) {
      window.dispatchEvent(
        new CustomEvent("lanlan:round", { detail: { token, phase, payload } }),
      );
    },
    finish() {
      token = null;
    },
  };
}
