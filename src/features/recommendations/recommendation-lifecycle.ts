import type { QueryClient } from "@tanstack/vue-query";
import type { Pinia } from "pinia";
import { watch } from "vue";
import type { RealtimeConnection } from "@/lib/realtime/connection";
import { useAuthStore } from "@/stores/auth.store";
import { recommendationKeys } from "./recommendation-keys";

export function installRecommendationLifecycle(
  pinia: Pinia,
  queryClient: QueryClient,
  connection: RealtimeConnection,
): () => void {
  const auth = useAuthStore(pinia);
  const invalidate = () => {
    if (auth.status === "authenticated" && auth.user?.type === "CUSTOMER") {
      void queryClient.invalidateQueries({
        queryKey: recommendationKeys.scope(`customer:${auth.user.id}`),
      });
    }
  };
  const stopIdentity = watch(
    () => `${auth.status}:${auth.user?.id ?? ""}`,
    () => {
      void queryClient.cancelQueries({ queryKey: recommendationKeys.all });
      queryClient.removeQueries({ queryKey: recommendationKeys.all });
    },
    { flush: "sync", immediate: true },
  );
  const stopOrders = connection.on("order.changed", (event) => {
    if (event?.version === 1) invalidate();
  });
  const stopReconcile = connection.onReconcile(invalidate);
  window.addEventListener("bookora:engagement-changed", invalidate);
  return () => {
    stopIdentity();
    stopOrders();
    stopReconcile();
    window.removeEventListener("bookora:engagement-changed", invalidate);
  };
}
