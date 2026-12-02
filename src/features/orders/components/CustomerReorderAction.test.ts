// @vitest-environment happy-dom
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
  AuthMeResponseDto,
  CartResponseDto,
  CustomerOrderResponseDto,
  ReorderResponseDto,
} from "@/api/generated/models";
import { useAuthStore } from "@/stores/auth.store";
import { useStorefrontBranchStore } from "@/stores/storefront-branch.store";
import CustomerReorderAction from "./CustomerReorderAction.vue";

const { api, sync, push, success, error } = vi.hoisted(() => ({
  api: vi.fn(),
  sync: vi.fn().mockResolvedValue(undefined),
  push: vi.fn().mockResolvedValue(undefined),
  success: vi.fn(),
  error: vi.fn(),
}));
vi.mock("@/features/orders/api/customer-orders-api", () => ({
  reorderCustomerOrder: api,
}));
vi.mock("@/features/cart/api/cart-api", () => ({
  useCartActions: () => ({ sync }),
}));
vi.mock("vue-router", () => ({ useRouter: () => ({ push }) }));
vi.mock("vue-sonner", () => ({ toast: { success, error } }));

const order = {
  id: "order",
  branchId: "old-branch",
  status: "COMPLETED",
} as CustomerOrderResponseDto;
const line = {
  variantId: "variant",
  productName: "Sách QA",
  variantLabel: "Bìa cứng",
  quantity: 2,
  reason: null,
};
const cartResult: CartResponseDto = {
  branch: {
    id: "current-branch",
    code: "QA",
    name: "QA",
    address: "QA",
    isActive: true,
  },
  items: [],
  itemCount: 1,
  totalQuantity: 2,
  subtotalAllEligible: 240000,
  hasBlockingIssues: false,
  blockingIssues: [],
};
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { resolve, promise };
}

describe("Customer reorder interaction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setActivePinia(createPinia());
    useStorefrontBranchStore().selectedBranchId = "current-branch";
    document.body.innerHTML = "";
  });
  function render() {
    return mount(CustomerReorderAction, {
      props: { order },
      attachTo: document.body,
    });
  }

  it("disables while pending, suppresses double click, uses current branch and syncs before cart navigation", async () => {
    const waiting = deferred<ReorderResponseDto>();
    api.mockReturnValueOnce(waiting.promise);
    const wrapper = render();
    const button = wrapper.get("button");
    await button.trigger("click");
    await button.trigger("click");
    expect(button.attributes("disabled")).toBeDefined();
    expect(api).toHaveBeenCalledTimes(1);
    expect(api).toHaveBeenCalledWith("order", "current-branch");
    waiting.resolve({ added: [line], skipped: [], cart: cartResult });
    await flushPromises();
    expect(sync).toHaveBeenCalledOnce();
    expect(success).toHaveBeenCalledOnce();
    expect(push).toHaveBeenCalledWith({ name: "client-cart" });
    expect(sync.mock.invocationCallOrder[0]).toBeLessThan(
      push.mock.invocationCallOrder[0]!,
    );
    wrapper.unmount();
  });

  it("shows every skipped line in a dialog and allows continuing after partial success", async () => {
    api.mockResolvedValueOnce({
      added: [line],
      skipped: [{ ...line, reason: "Hết hàng tại chi nhánh" }],
      cart: { totalQuantity: 2 },
    });
    const wrapper = render();
    await wrapper.get("button").trigger("click");
    await flushPromises();
    expect(document.body.textContent).toContain("Đã thêm một phần");
    expect(document.body.textContent).toContain("Hết hàng tại chi nhánh");
    expect(push).not.toHaveBeenCalled();
    Array.from(document.body.querySelectorAll("button"))
      .find((item) => item.textContent?.includes("Đến giỏ hàng"))
      ?.click();
    await flushPromises();
    expect(push).toHaveBeenCalledOnce();
    wrapper.unmount();
  });

  it("all-skipped keeps the page and cart unchanged", async () => {
    api.mockResolvedValueOnce({
      added: [],
      skipped: [{ ...line, reason: "Phiên bản đã bị xóa" }],
      cart: null,
    });
    const wrapper = render();
    await wrapper.get("button").trigger("click");
    await flushPromises();
    expect(document.body.textContent).toContain("Phiên bản đã bị xóa");
    expect(sync).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it.each(["branch", "account"])(
    "ignores pending response after %s changes, including switch away and back",
    async (kind) => {
      const waiting = deferred<ReorderResponseDto>();
      api.mockReturnValueOnce(waiting.promise);
      const wrapper = render();
      await wrapper.get("button").trigger("click");
      if (kind === "branch") {
        useStorefrontBranchStore().selectedBranchId = "other";
        useStorefrontBranchStore().selectedBranchId = "current-branch";
      } else {
        useAuthStore().user = { id: "another-account" } as AuthMeResponseDto;
        useAuthStore().user = null;
      }
      waiting.resolve({ added: [line], skipped: [], cart: cartResult });
      await flushPromises();
      expect(sync).not.toHaveBeenCalled();
      expect(push).not.toHaveBeenCalled();
      expect(success).not.toHaveBeenCalled();
      wrapper.unmount();
    },
  );

  it("accepts the result when the same account profile is refreshed", async () => {
    useAuthStore().user = { id: "same-account" } as AuthMeResponseDto;
    const waiting = deferred<ReorderResponseDto>();
    api.mockReturnValueOnce(waiting.promise);
    const wrapper = render();
    await wrapper.get("button").trigger("click");
    useAuthStore().user = {
      id: "same-account",
      fullName: "Updated profile",
    } as AuthMeResponseDto;
    waiting.resolve({ added: [line], skipped: [], cart: cartResult });
    await flushPromises();
    expect(sync).toHaveBeenCalledOnce();
    expect(push).toHaveBeenCalledWith({ name: "client-cart" });
    wrapper.unmount();
  });

  it("does not retry a failed mutation", async () => {
    api.mockRejectedValueOnce(new Error("database error"));
    const wrapper = render();
    await wrapper.get("button").trigger("click");
    await flushPromises();
    expect(api).toHaveBeenCalledOnce();
    expect(error).toHaveBeenCalledOnce();
    expect(sync).not.toHaveBeenCalled();
    wrapper.unmount();
  });
});
