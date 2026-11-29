<script setup lang="ts">
import { Sparkles } from "@lucide/vue";
import BookSection from "@/components/client/home/BookSection.vue";
import { Skeleton } from "@/components/ui/skeleton";
import { useRecommendations } from "./use-recommendations";

const { products, pending } = useRecommendations();
</script>

<template>
  <div
    v-if="pending"
    aria-label="Đang tải gợi ý riêng"
    class="flex gap-3 overflow-hidden rounded-xl border bg-background p-4"
  >
    <Skeleton v-for="i in 3" :key="i" class="h-36 w-36 shrink-0" />
  </div>
  <BookSection
    v-else-if="products.length"
    title="Dành riêng cho bạn"
    :books="products"
    subtitle="Khám phá những sản phẩm phù hợp với sở thích của bạn"
  >
    <template #title
      ><Sparkles
        aria-hidden="true"
        class="size-5 shrink-0 text-[var(--bookora-green)]"
      />
      Dành riêng cho bạn</template
    >
  </BookSection>
</template>
