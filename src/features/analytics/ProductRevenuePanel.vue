<script setup lang="ts">
import { computed, h, ref } from "vue";
import { keepPreviousData, useQuery } from "@tanstack/vue-query";
import type { ColumnDef } from "@tanstack/vue-table";
import { Banknote, Box } from "@lucide/vue";
import type {
  ProductRevenueRowDto,
  RevenueProductsParams,
  RevenueProductSummaryParams,
} from "@/api/generated/models";
import {
  revenueProducts,
  revenueProductSummary,
} from "@/api/generated/endpoints/revenue-reports/revenue-reports";
import { BRANCH_HEADER_NAME } from "@/api/http/branch-scope";
import DataTable from "@/components/admin/table/DataTable.vue";
import DataTableColumnHeader from "@/components/admin/table/DataTableColumnHeader.vue";
import type { DataTableQuery } from "@/components/admin/table/interface";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import MetricCard from "./MetricCard.vue";
import ProductThumbnail from "./ProductThumbnail.vue";
import ProductVariantRevenue from "./ProductVariantRevenue.vue";
import {
  analyticsScopeKey,
  formatCurrency,
  formatNumber,
} from "./analytics-format";

const props = defineProps<{
  filters: RevenueProductSummaryParams;
  branchId: string | null;
  valid: boolean;
}>();
const tableState = ref<DataTableQuery>({
  page: 1,
  pageSize: 10,
  sort: [{ id: "netRevenue", desc: true }],
});
const request = computed(() =>
  props.branchId
    ? { headers: { [BRANCH_HEADER_NAME]: props.branchId } }
    : undefined,
);
const scope = computed(() => analyticsScopeKey(props.branchId));
const params = computed<RevenueProductsParams>(() => ({
  ...props.filters,
  page: tableState.value.page,
  limit: tableState.value.pageSize,
  sortBy:
    tableState.value.sort?.[0]?.id === "soldQuantity"
      ? "soldQuantity"
      : "netRevenue",
  sortOrder: tableState.value.sort?.[0]?.desc === false ? "asc" : "desc",
}));
const summaryQuery = useQuery({
  queryKey: computed(() => [
    "analytics",
    "revenue",
    "products-summary",
    scope.value,
    props.filters,
  ]),
  queryFn: ({ signal }) =>
    revenueProductSummary(props.filters, request.value, signal),
  enabled: computed(() => props.valid),
});
const productsQuery = useQuery({
  queryKey: computed(() => [
    "analytics",
    "revenue",
    "products",
    scope.value,
    params.value,
  ]),
  queryFn: ({ signal }) => revenueProducts(params.value, request.value, signal),
  enabled: computed(() => props.valid),
  // The parent remounts on scope/filter changes; retain metadata only for pagination/sorting here.
  placeholderData: keepPreviousData,
});
const summary = computed(() => summaryQuery.data.value?.data);
const rows = computed(() => productsQuery.data.value?.data ?? []);
const meta = computed(() => productsQuery.data.value?.meta);
const maximum = computed(() =>
  Math.max(
    1,
    ...(summary.value?.topProducts.map((item) => item.netRevenue) ?? []),
  ),
);
const amountCell = (value: number) =>
  h(
    "div",
    { class: "text-right whitespace-nowrap tabular-nums" },
    formatCurrency(value),
  );
const columns: ColumnDef<ProductRevenueRowDto, unknown>[] = [
  {
    accessorKey: "productName",
    header: "Sản phẩm",
    size: 280,
    enableSorting: false,
    cell: ({ row }) =>
      h("div", { class: "flex w-64 min-w-0 items-center gap-3" }, [
        h(ProductThumbnail, {
          src: row.original.imageUrl,
          alt: row.original.productName,
        }),
        h(
          "span",
          {
            class: "min-w-0 flex-1 truncate font-medium",
            title: row.original.productName,
          },
          row.original.productName,
        ),
      ]),
  },
  {
    accessorKey: "soldQuantity",
    meta: { title: "Số lượng đã bán" },
    size: 170,
    header: ({ column }) =>
      h(DataTableColumnHeader<ProductRevenueRowDto>, {
        column,
        title: "Số lượng đã bán",
        class: "justify-end",
      }),
    cell: ({ row }) =>
      h(
        "div",
        { class: "text-right tabular-nums" },
        formatNumber(row.original.soldQuantity),
      ),
  },
  {
    accessorKey: "grossRevenue",
    header: () => h("div", { class: "text-right" }, "Trước giảm giá"),
    size: 180,
    enableSorting: false,
    cell: ({ row }) => amountCell(row.original.grossRevenue),
  },
  {
    accessorKey: "productDiscount",
    header: () => h("div", { class: "text-right" }, "Giảm giá sản phẩm"),
    size: 180,
    enableSorting: false,
    cell: ({ row }) => amountCell(row.original.productDiscount),
  },
  {
    accessorKey: "allocatedCoupon",
    header: () => h("div", { class: "text-right" }, "Coupon phân bổ"),
    size: 170,
    enableSorting: false,
    cell: ({ row }) => amountCell(row.original.allocatedCoupon),
  },
  {
    accessorKey: "netRevenue",
    meta: { title: "Doanh thu thuần" },
    size: 190,
    header: ({ column }) =>
      h(DataTableColumnHeader<ProductRevenueRowDto>, {
        column,
        title: "Doanh thu thuần",
        class: "justify-end",
      }),
    cell: ({ row }) => amountCell(row.original.netRevenue),
  },
  {
    accessorKey: "revenueShare",
    header: () => h("div", { class: "text-right" }, "Tỷ trọng tiền hàng"),
    size: 170,
    enableSorting: false,
    cell: ({ row }) =>
      h(
        "div",
        { class: "text-right tabular-nums" },
        `${new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 }).format(row.original.revenueShare)}%`,
      ),
  },
];

function retry(): void {
  void summaryQuery.refetch();
  void productsQuery.refetch();
}
</script>

<template>
  <div class="min-w-0 space-y-4" data-testid="product-revenue-panel">
    <div v-if="summaryQuery.isPending.value" class="grid gap-4 sm:grid-cols-2">
      <Skeleton v-for="item in 2" :key="item" class="h-28" />
    </div>
    <Card v-else-if="summaryQuery.isError.value"
      ><CardContent class="space-y-3 p-5" role="alert"
        ><p>Không thể tải tổng hợp doanh thu sản phẩm.</p>
        <Button class="cursor-pointer" @click="retry"
          >Thử lại</Button
        ></CardContent
      ></Card
    >
    <template v-else-if="summary">
      <div
        class="grid gap-4 lg:grid-cols-2 [&_p.text-2xl]:whitespace-normal [&_p.text-2xl]:break-words [&_p.text-2xl]:text-xl [&_p.text-2xl]:overflow-visible"
      >
        <MetricCard
          label="Doanh thu tiền hàng sau giảm giá"
          :value="formatCurrency(summary.merchandiseRevenue)"
          :icon="Banknote"
          accent-class="bg-blue-600"
          icon-class="bg-blue-50 text-blue-600"
        />
        <MetricCard
          label="Tổng số lượng sản phẩm đã bán"
          :value="formatNumber(summary.soldQuantity)"
          :icon="Box"
          accent-class="bg-blue-600"
          icon-class="bg-blue-50 text-blue-600"
        />
      </div>
      <Card class="min-w-0 overflow-hidden">
        <CardHeader
          ><CardTitle>Top 5 sản phẩm theo doanh thu</CardTitle></CardHeader
        >
        <CardContent>
          <ul
            v-if="summary.topProducts.length"
            class="space-y-4"
            aria-label="Top 5 theo doanh thu thuần"
          >
            <li
              v-for="item in summary.topProducts"
              :key="item.productKey"
              class="space-y-1.5"
            >
              <div
                class="flex min-w-0 items-start justify-between gap-4 text-sm"
              >
                <span class="min-w-0 flex-1 truncate font-medium" :title="item.productName">{{
                  item.productName
                }}</span
                ><strong class="shrink-0 whitespace-nowrap tabular-nums">{{
                  formatCurrency(item.netRevenue)
                }}</strong>
              </div>
              <div
                class="h-3 overflow-hidden rounded-full bg-muted"
                role="img"
                :aria-label="`${item.productName}: ${formatCurrency(item.netRevenue)}`"
              >
                <div
                  class="h-full rounded-full bg-blue-600"
                  :style="{
                    width: `${Math.max(0, (item.netRevenue / maximum) * 100)}%`,
                  }"
                />
              </div>
            </li>
          </ul>
          <p v-else class="py-8 text-center text-sm text-muted-foreground">
            Chưa có giao dịch sản phẩm trong phạm vi đã chọn.
          </p>
        </CardContent>
      </Card>
    </template>
    <Card class="min-w-0 overflow-hidden">
      <CardHeader
        ><CardTitle>Doanh thu theo sản phẩm</CardTitle>
        <p class="text-sm text-muted-foreground">
          Mở rộng sản phẩm để xem doanh thu từng biến thể.
        </p></CardHeader
      >
      <CardContent class="min-w-0 px-3 sm:px-5">
        <DataTable
          :columns="columns"
          :data="rows"
          :row-count="meta?.total"
          :page-count="meta?.lastPage"
          :is-loading="productsQuery.isFetching.value"
          :error="
            productsQuery.isError.value
              ? 'Không thể tải doanh thu sản phẩm.'
              : null
          "
          :config="{
            rowIdKey: 'productKey',
            pageSize: 10,
            initialSorting: [{ id: 'netRevenue', desc: true }],
            enableExpanding: true,
            expansionMode: 'detail',
            enableColumnVisibility: false,
            enableColumnSticky: false,
          }"
          :page-size-options="[10, 20, 50]"
          show-row-count
          @update:query="tableState = $event"
          @retry="retry"
        >
          <template #expanded-row="{ rowData }"
            ><ProductVariantRevenue
              :product-key="rowData.productKey"
              :filters="filters"
              :branch-id="branchId"
          /></template>
          <template #empty
            ><p class="py-8 text-sm text-muted-foreground">
              Chưa có giao dịch sản phẩm trong phạm vi đã chọn.
            </p></template
          >
        </DataTable>
      </CardContent>
    </Card>
  </div>
</template>
