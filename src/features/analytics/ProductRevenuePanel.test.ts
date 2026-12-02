// @vitest-environment happy-dom
import { flushPromises, mount } from "@vue/test-utils";
import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";
import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it, vi } from "vitest";
import type { ProductRevenueRowDto } from "@/api/generated/models";
import ProductRevenuePanel from "./ProductRevenuePanel.vue";
import ProductVariantRevenue from "./ProductVariantRevenue.vue";

const { products, summary, variants } = vi.hoisted(() => ({
  products: vi.fn(),
  summary: vi.fn(),
  variants: vi.fn(),
}));
vi.mock("@/api/generated/endpoints/revenue-reports/revenue-reports", () => ({
  revenueProducts: products,
  revenueProductSummary: summary,
  revenueProductVariants: variants,
}));
const row: ProductRevenueRowDto = {
  productKey: "product:one",
  productId: "one",
  productName: "Sách QA",
  imageUrl: null,
  soldQuantity: 2,
  grossRevenue: 300000,
  productDiscount: 60000,
  allocatedCoupon: 10000,
  merchandiseBeforeCoupon: 240000,
  netRevenue: 230000,
  revenueShare: 23,
};

describe("Product revenue interface", () => {
  it("renders full-scope KPI/share and real expandable DataTable without search", async () => {
    products.mockResolvedValue({
      data: [row],
      meta: { total: 11, page: 1, lastPage: 2, hasNextPage: true },
    });
    summary.mockResolvedValue({
      data: {
        merchandiseRevenue: 1000000,
        soldQuantity: 20,
        topProducts: [row],
      },
    });
    variants.mockResolvedValue({
      data: {
        items: [
          {
            ...row,
            variantKey: "variant:one",
            variantId: "one",
            variantLabel: "Bìa cứng",
          },
        ],
      },
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/", component: { template: "<div />" } }],
    });
    await router.push("/");
    const wrapper = mount(ProductRevenuePanel, {
      props: {
        filters: { preset: "30D", paymentMethod: "ALL" },
        branchId: "branch-one",
        valid: true,
      },
      global: { plugins: [[VueQueryPlugin, { queryClient: client }], router] },
    });
    await flushPromises();
    expect(
      wrapper.findAll("input[type=search], input[placeholder*=Tìm]"),
    ).toHaveLength(0);
    expect(wrapper.text()).toContain("1.000.000");
    expect(wrapper.text()).toContain("23%");
    expect(variants).not.toHaveBeenCalled();
    await wrapper
      .get('button[aria-label="Mở rộng dòng product:one"]')
      .trigger("click");
    await flushPromises();
    expect(wrapper.text()).toContain("Bìa cứng");
    expect(variants).toHaveBeenCalledOnce();
    expect(products.mock.calls.at(-1)?.[0]).toMatchObject({
      page: 1,
      limit: 10,
      sortBy: "netRevenue",
      sortOrder: "desc",
    });
    let resolveNext!: (data: unknown) => void;
    products.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveNext = resolve;
      }),
    );
    await wrapper.get('button[aria-label="Trang sau"]').trigger("click");
    await flushPromises();
    expect(products.mock.calls.at(-1)?.[0]).toMatchObject({ page: 2 });
    expect(wrapper.text()).toContain("Trang 2 / 2");
    resolveNext({
      data: [{ ...row, productKey: "product:two" }],
      meta: { total: 11, page: 2, lastPage: 2, hasNextPage: false },
    });
    await flushPromises();
    expect(wrapper.text()).toContain("Trang 2 / 2");
    wrapper.unmount();
    client.clear();
  });

  it("does not render previous branch variant data after scope changes during loading", async () => {
    let resolveOld!: (data: unknown) => void;
    variants
      .mockReset()
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveOld = resolve;
        }),
      )
      .mockResolvedValueOnce({ data: { items: [] } });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const wrapper = mount(ProductVariantRevenue, {
      props: {
        productKey: "product:one",
        branchId: "old",
        filters: { preset: "30D" },
      },
      global: { plugins: [[VueQueryPlugin, { queryClient: client }]] },
    });
    await flushPromises();
    await wrapper.setProps({ branchId: "new" });
    await flushPromises();
    resolveOld({
      data: {
        items: [
          { ...row, variantKey: "old", variantLabel: "Dữ liệu chi nhánh cũ" },
        ],
      },
    });
    await flushPromises();
    expect(wrapper.text()).not.toContain("Dữ liệu chi nhánh cũ");
    expect(wrapper.text()).toContain("Chưa có dữ liệu");
    wrapper.unmount();
    client.clear();
  });
});
