import { computed } from "vue";
import { useQuery } from "@tanstack/vue-query";
import {
  customerRecommendations,
  storefrontRecommendations,
} from "@/api/generated/endpoints/recommendations/recommendations";
import { useAuthStore } from "@/stores/auth.store";
import { useRecentlyViewed } from "@/features/storefront/composables/use-recently-viewed";
import { recommendationKeys } from "./recommendation-keys";

const ULID = /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/;

export function useRecommendations() {
  const auth = useAuthStore();
  const history = useRecentlyViewed();
  const scope = computed(() =>
    auth.status === "anonymous"
      ? "guest"
      : auth.status === "authenticated" && auth.user?.type === "CUSTOMER"
        ? `customer:${auth.user.id}`
        : "disabled",
  );
  const viewed = computed(() =>
    [
      ...new Set(
        history.entries.value
          .map((p) => p.productId)
          .filter((id) => ULID.test(id)),
      ),
    ].slice(0, 12),
  );
  const enabled = computed(
    () =>
      scope.value !== "disabled" &&
      (scope.value !== "guest" || viewed.value.length > 0),
  );
  const query = useQuery({
    queryKey: computed(() =>
      recommendationKeys.list(scope.value, viewed.value),
    ),
    enabled,
    queryFn: async ({ queryKey, signal }) => {
      const [, requestScope, ids] = queryKey;
      const params = { viewedIds: [...ids] };
      const options = { paramsSerializer: { indexes: null } };
      const response =
        requestScope === "guest"
          ? await storefrontRecommendations(params, options, signal)
          : await customerRecommendations(params, options, signal);
      return {
        scope: requestScope,
        ids: JSON.stringify(ids),
        items: response.data,
      };
    },
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    retry: false,
  });
  const products = computed(() => {
    const data = query.data.value;
    return enabled.value &&
      !query.isError.value &&
      data?.scope === scope.value &&
      data.ids === JSON.stringify(viewed.value)
      ? data.items
      : [];
  });
  const pending = computed(
    () => enabled.value && query.isFetching.value && !products.value.length,
  );
  return { products, pending, query };
}
