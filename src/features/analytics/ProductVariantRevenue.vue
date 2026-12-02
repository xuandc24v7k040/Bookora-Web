<script setup lang="ts">
import { computed } from "vue";
import { useQuery } from "@tanstack/vue-query";
import type { RevenueProductVariantsParams } from "@/api/generated/models";
import { revenueProductVariants } from "@/api/generated/endpoints/revenue-reports/revenue-reports";
import { BRANCH_HEADER_NAME } from "@/api/http/branch-scope";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  analyticsScopeKey,
  formatCurrency,
  formatNumber,
} from "./analytics-format";

const props = defineProps<{
  productKey: string;
  filters: RevenueProductVariantsParams;
  branchId: string | null;
}>();
const query = useQuery({
  queryKey: computed(() => [
    "analytics",
    "revenue",
    "variants",
    analyticsScopeKey(props.branchId),
    props.filters,
    props.productKey,
  ]),
  queryFn: ({ signal }) =>
    revenueProductVariants(
      encodeURIComponent(props.productKey),
      props.filters,
      props.branchId
        ? { headers: { [BRANCH_HEADER_NAME]: props.branchId } }
        : undefined,
      signal,
    ),
});
const rows = computed(() => query.data.value?.data.items ?? []);
</script>

<template>
  <div class="border-l-4 border-primary/20 bg-muted/30 p-4 pl-8">
    <h3 class="mb-3 text-sm font-semibold">Doanh thu từng biến thể</h3>
    <Skeleton v-if="query.isPending.value" class="h-16" />
    <div
      v-else-if="query.isError.value"
      class="flex items-center gap-3 text-sm"
      role="alert"
    >
      Không thể tải chi tiết biến thể.<Button
        size="sm"
        variant="outline"
        class="cursor-pointer"
        @click="query.refetch()"
        >Thử lại</Button
      >
    </div>
    <Table
      v-else
      class="min-w-[1000px] [&_td:not(:first-child)]:text-right [&_td:not(:first-child)]:whitespace-nowrap [&_th:not(:first-child)]:text-right"
    >
      <TableHeader
        ><TableRow
          ><TableHead>Biến thể</TableHead><TableHead>Số lượng</TableHead
          ><TableHead>Trước giảm giá</TableHead
          ><TableHead>Giảm giá sản phẩm</TableHead
          ><TableHead>Coupon phân bổ</TableHead
          ><TableHead>Doanh thu thuần</TableHead></TableRow
        ></TableHeader
      >
      <TableBody
        ><TableRow v-for="row in rows" :key="row.variantKey"
          ><TableCell
            class="max-w-72 whitespace-normal break-words font-medium"
            >{{ row.variantLabel || "Mặc định" }}</TableCell
          ><TableCell>{{ formatNumber(row.soldQuantity) }}</TableCell
          ><TableCell>{{ formatCurrency(row.grossRevenue) }}</TableCell
          ><TableCell>{{ formatCurrency(row.productDiscount) }}</TableCell
          ><TableCell>{{ formatCurrency(row.allocatedCoupon) }}</TableCell
          ><TableCell class="font-semibold">{{
            formatCurrency(row.netRevenue)
          }}</TableCell></TableRow
        ><TableRow v-if="!rows.length"
          ><TableCell colspan="6"
            >Chưa có dữ liệu biến thể.</TableCell
          ></TableRow
        ></TableBody
      >
    </Table>
  </div>
</template>
