<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { LoaderCircle, ShoppingCart } from "@lucide/vue";
import { toast } from "vue-sonner";
import type {
  CustomerOrderResponseDto,
  ReorderResponseDto,
} from "@/api/generated/models";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCartActions } from "@/features/cart/api/cart-api";
import { reorderCustomerOrder } from "@/features/orders/api/customer-orders-api";
import { useAuthStore } from "@/stores/auth.store";
import { useStorefrontBranchStore } from "@/stores/storefront-branch.store";

const props = defineProps<{
  order: CustomerOrderResponseDto;
  compact?: boolean;
}>();
const auth = useAuthStore();
const branches = useStorefrontBranchStore();
const router = useRouter();
const cart = useCartActions();
const pending = ref(false);
const result = ref<ReorderResponseDto | null>(null);
const open = ref(false);
let revision = 0;
watch(
  [() => auth.user?.id, () => branches.selectedBranchId],
  () => {
    revision++;
    open.value = false;
    result.value = null;
  },
  { flush: "sync" },
);
onBeforeUnmount(() => {
  revision++;
});

async function reorder(): Promise<void> {
  if (pending.value) return;
  const branchId = branches.selectedBranchId;
  if (!branchId) {
    toast.error("Vui lòng chọn chi nhánh để mua lại.");
    return;
  }
  const started = revision;
  const isCurrent = () => started === revision;
  pending.value = true;
  try {
    const response = await reorderCustomerOrder(props.order.id, branchId);
    if (!isCurrent()) return;
    if (response.cart) await cart.sync(response.cart, "ADD_ITEM", isCurrent);
    if (!isCurrent()) return;
    if (response.skipped.length === 0 && response.added.length > 0) {
      toast.success("Đã thêm sản phẩm mua lại vào giỏ hàng.");
      await router.push({ name: "client-cart" });
    } else {
      result.value = response;
      open.value = true;
    }
  } catch {
    if (isCurrent())
      toast.error(
        "Không thể mua lại đơn hàng. Vui lòng kiểm tra trạng thái đơn, chi nhánh và giỏ hàng trước khi thử lại.",
      );
  } finally {
    pending.value = false;
  }
}

function goToCart(): void {
  open.value = false;
  void router.push({ name: "client-cart" });
}
</script>

<template>
  <div
    v-if="order.status === 'COMPLETED'"
    class="min-w-0"
    :class="compact ? 'w-full sm:w-auto' : ''"
  >
    <Button
      type="button"
      :size="compact ? 'sm' : 'default'"
      :disabled="pending"
      :aria-busy="pending"
      class="w-full cursor-pointer bg-[var(--bookora-green)] text-white hover:bg-[var(--bookora-green-hover)] sm:w-auto"
      @click.stop="reorder"
    >
      <LoaderCircle v-if="pending" class="size-4 animate-spin" /><ShoppingCart
        v-else
        class="size-4"
      />
      {{ pending ? "Đang mua lại..." : "Mua lại" }}
    </Button>
    <p
      v-if="
        branches.selectedBranchId &&
        branches.selectedBranchId !== order.branchId
      "
      class="mt-1 max-w-64 text-xs text-slate-500"
    >
      Mua lại tại {{ branches.selectedBranch?.name ?? "chi nhánh hiện tại" }}.
    </p>
  </div>
  <Dialog v-model:open="open">
    <DialogContent
      class="bookora-client-theme max-w-[calc(100vw-2rem)] sm:max-w-lg"
    >
      <DialogHeader>
        <DialogTitle>{{
          result?.added.length
            ? "Đã thêm một phần vào giỏ hàng"
            : "Chưa thể mua lại đơn hàng"
        }}</DialogTitle>
        <DialogDescription
          >{{ result?.added.length ?? 0 }} dòng đã thêm. Các dòng sau chưa thể
          mua lại tại chi nhánh hiện tại.</DialogDescription
        >
      </DialogHeader>
      <ScrollArea class="max-h-[50vh] pr-3">
        <ul class="space-y-3">
          <li
            v-for="(line, index) in result?.skipped"
            :key="index"
            class="rounded-lg border p-3 text-sm"
          >
            <p class="break-words font-semibold">{{ line.productName }}</p>
            <p class="text-slate-500">
              {{ line.variantLabel || "Mặc định" }} · Số lượng:
              {{ line.quantity }}
            </p>
            <p class="mt-1 text-red-700">{{ line.reason }}</p>
          </li>
        </ul>
      </ScrollArea>
      <DialogFooter class="gap-2">
        <Button variant="outline" class="cursor-pointer" @click="open = false"
          >Đóng</Button
        >
        <Button
          v-if="result?.added.length"
          class="cursor-pointer bg-[var(--bookora-green)] text-white hover:bg-[var(--bookora-green-hover)]"
          @click="goToCart"
          >Đến giỏ hàng</Button
        >
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
