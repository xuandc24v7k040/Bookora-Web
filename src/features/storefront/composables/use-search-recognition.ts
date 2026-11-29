import {
  computed,
  onScopeDispose,
  ref,
  shallowRef,
  watchEffect,
  type MaybeRef,
  unref,
} from "vue";
import { useRoute } from "vue-router";
import { useQueryClient } from "@tanstack/vue-query";
import type {
  PublicProductListResponseDto,
  StorefrontProductsListParams,
} from "@/api/generated/models";
import { storefrontQueryKeys } from "@/features/storefront/api/storefront-api";

const confirmed = shallowRef<{ route: string; hybrid: boolean } | null>(null);

export function useSearchRecognition(
  params: MaybeRef<StorefrontProductsListParams>,
) {
  const route = useRoute();
  const client = useQueryClient();
  const revision = ref(0);
  const unsubscribe = client.getQueryCache().subscribe(() => {
    revision.value++;
  });
  const hybrid = computed(() => {
    void revision.value;
    const state = client.getQueryState<PublicProductListResponseDto>(
      storefrontQueryKeys.products(unref(params)),
    );
    return Boolean(
      unref(params).q &&
      state?.status === "success" &&
      state.fetchStatus === "idle" &&
      state.data?.searchMode === "HYBRID",
    );
  });
  watchEffect(
    () => {
      confirmed.value = { route: route.fullPath, hybrid: hybrid.value };
    },
    { flush: "sync" },
  );
  onScopeDispose(() => {
    unsubscribe();
    confirmed.value = null;
  });
  return hybrid;
}

export function useConfirmedHybrid() {
  const route = useRoute();
  return computed(
    () =>
      route.path === "/san-pham" &&
      confirmed.value?.route === route.fullPath &&
      confirmed.value.hybrid,
  );
}
