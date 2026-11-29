// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, nextTick } from "vue";
import { mount, flushPromises, type VueWrapper } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";
import type { AuthMeResponseDto } from "@/api/generated/models";
import { useAuthStore } from "@/stores/auth.store";
import { useRecentlyViewed } from "@/features/storefront/composables/use-recently-viewed";
import type { RealtimeConnection } from "@/lib/realtime/connection";
import { useRecommendations } from "./use-recommendations";
import { installRecommendationLifecycle } from "./recommendation-lifecycle";

const mocks = vi.hoisted(() => ({ guest: vi.fn(), customer: vi.fn() }));
vi.mock("@/api/generated/endpoints/recommendations/recommendations", () => ({
  storefrontRecommendations: mocks.guest,
  customerRecommendations: mocks.customer,
}));
const source = "01KY57PGZH4F7Y00FRMHS99H1P";
const Harness = defineComponent({
  setup: useRecommendations,
  template:
    '<div><span v-if="pending">pending</span><span v-for="p in products" :key="p.id">{{p.name}}</span></div>',
});
describe("recommendation request scope and cold re-entry", () => {
  let client: QueryClient;
  let wrapper: VueWrapper | undefined;
  let stop: (() => void) | undefined;
  let pinia: ReturnType<typeof createPinia>;
  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
    useAuthStore().$patch({ status: "anonymous", user: null });
    useRecentlyViewed().clear();
    client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    mocks.guest.mockReset().mockResolvedValue({ data: [] });
    mocks.customer.mockReset().mockResolvedValue({ data: [] });
  });
  afterEach(async () => {
    wrapper?.unmount();
    wrapper = undefined;
    stop?.();
    stop = undefined;
    await client.cancelQueries();
    client.clear();
  });
  const render = () =>
    (wrapper = mount(Harness, {
      global: { plugins: [pinia, [VueQueryPlugin, { queryClient: client }]] },
    }));
  const customer = (id: string) => {
    useAuthStore().$patch({
      status: "authenticated",
      user: { id, type: "CUSTOMER" } as AuthMeResponseDto,
    });
  };

  it("does not request or keep a skeleton for a fresh guest", async () => {
    render();
    await flushPromises();
    expect(mocks.guest).not.toHaveBeenCalled();
    expect(mocks.customer).not.toHaveBeenCalled();
    expect(wrapper!.text()).toBe("");
  });
  it("uses ordered bounded views and clears immediately without a new empty request", async () => {
    mocks.guest.mockResolvedValue({
      data: [{ id: "one", name: "Guest discovery" }],
    });
    useRecentlyViewed().add(source);
    render();
    await flushPromises();
    expect(wrapper!.text()).toContain("Guest discovery");
    expect(mocks.guest.mock.calls[0][0]).toEqual({ viewedIds: [source] });
    useRecentlyViewed().clear();
    await nextTick();
    expect(wrapper!.text()).toBe("");
    expect(mocks.guest).toHaveBeenCalledTimes(1);
  });
  it("requests DB-only customer signals even without local views", async () => {
    customer("A");
    render();
    await flushPromises();
    expect(mocks.customer).toHaveBeenCalledTimes(1);
    expect(mocks.customer.mock.calls[0][0]).toEqual({ viewedIds: [] });
    expect(mocks.guest).not.toHaveBeenCalled();
  });
  it("waits for auth resolution instead of transiently treating the user as guest", async () => {
    useRecentlyViewed().add(source);
    useAuthStore().$patch({ status: "unknown" });
    render();
    await flushPromises();
    expect(mocks.guest).not.toHaveBeenCalled();
    customer("A");
    await flushPromises();
    expect(mocks.customer).toHaveBeenCalledTimes(1);
  });
  it("refetches a transient empty response on Home re-entry without polling", async () => {
    useRecentlyViewed().add(source);
    mocks.guest
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: [{ id: "one", name: "Now ready" }] });
    render();
    await flushPromises();
    expect(mocks.guest).toHaveBeenCalledTimes(1);
    wrapper!.unmount();
    render();
    await flushPromises();
    expect(mocks.guest).toHaveBeenCalledTimes(2);
    expect(wrapper!.text()).toContain("Now ready");
  });
  it("does not publish late A data or retain A cache after switching principal", async () => {
    let finishA!: (v: unknown) => void;
    const deferred = new Promise((resolve) => {
      finishA = resolve;
    });
    mocks.customer
      .mockImplementationOnce(() => deferred)
      .mockResolvedValue({ data: [{ id: "B", name: "B discovery" }] });
    customer("A");
    const connection = {
      on: () => () => {},
      onReconcile: () => () => {},
    } as unknown as RealtimeConnection;
    stop = installRecommendationLifecycle(pinia, client, connection);
    render();
    await flushPromises();
    customer("B");
    await flushPromises();
    expect(wrapper!.text()).toContain("B discovery");
    finishA({ data: [{ id: "A", name: "A secret" }] });
    await flushPromises();
    expect(wrapper!.text()).not.toContain("A secret");
    expect(
      client
        .getQueryCache()
        .findAll()
        .some((q) => q.queryKey[1] === "customer:A"),
    ).toBe(false);
  });
  it("collapses failures without an automatic retry loop", async () => {
    useRecentlyViewed().add(source);
    mocks.guest.mockRejectedValue(new Error("unavailable"));
    render();
    await flushPromises();
    expect(wrapper!.text()).toBe("");
    expect(mocks.guest).toHaveBeenCalledTimes(1);
  });
});
