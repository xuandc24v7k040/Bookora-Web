// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { computed, defineComponent } from "vue";
import { mount, flushPromises, type VueWrapper } from "@vue/test-utils";
import { createMemoryHistory, createRouter, useRoute } from "vue-router";
import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";
import { storefrontQueryKeys } from "@/features/storefront/api/storefront-api";
import {
  useConfirmedHybrid,
  useSearchRecognition,
} from "./use-search-recognition";

describe("current-response-only Hybrid presentation", () => {
  let wrapper: VueWrapper;
  let client: QueryClient;
  afterEach(() => {
    wrapper?.unmount();
    client?.clear();
  });
  async function setup() {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/san-pham", component: { template: "<div />" } }],
    });
    await router.push("/san-pham?q=needs");
    client = new QueryClient();
    const Harness = defineComponent({
      setup() {
        const route = useRoute();
        const params = computed(() => ({
          q: String(route.query.q),
          categorySlug:
            typeof route.query.category === "string"
              ? route.query.category
              : undefined,
        }));
        return {
          hybrid: useSearchRecognition(params),
          header: useConfirmedHybrid(),
        };
      },
      template: "<div>{{hybrid}}/{{header}}</div>",
    });
    wrapper = mount(Harness, {
      global: { plugins: [router, [VueQueryPlugin, { queryClient: client }]] },
    });
    return {
      router,
      key: storefrontQueryKeys.products({
        q: "needs",
        categorySlug: undefined,
      }),
    };
  }
  it("treats absent/keyword metadata as neutral", async () => {
    const { key } = await setup();
    client.setQueryData(key, {});
    await flushPromises();
    expect(wrapper.text()).toBe("false/false");
    client.setQueryData(key, { searchMode: "KEYWORD" });
    await flushPromises();
    expect(wrapper.text()).toBe("false/false");
  });
  it("shares only confirmed matching hybrid state with the header", async () => {
    const { key } = await setup();
    client.setQueryData(key, { searchMode: "HYBRID" });
    await flushPromises();
    expect(wrapper.text()).toBe("true/true");
  });
  it("hides the old claim for same-q changed filters, including while fetching", async () => {
    const { router, key } = await setup();
    client.setQueryData(key, { searchMode: "HYBRID" });
    await flushPromises();
    await router.push("/san-pham?q=needs&category=other");
    await flushPromises();
    expect(wrapper.text()).toBe("false/false");
    let finish!: (value: unknown) => void;
    const nextKey = storefrontQueryKeys.products({
      q: "needs",
      categorySlug: "other",
    });
    const promise = client.fetchQuery({
      queryKey: nextKey,
      queryFn: () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    });
    await flushPromises();
    expect(wrapper.text()).toBe("false/false");
    finish({ searchMode: "KEYWORD" });
    await promise;
    await flushPromises();
    expect(wrapper.text()).toBe("false/false");
  });
});
