<template>
  <UModal
    v-model:open="isOpen"
    :title="state.id ? '编辑站点' : '新增站点'"
    :dismissible="false"
    :ui="{ footer: 'justify-end' }"
    aria-describedby="website-modal"
  >
    <template #body>
      <UForm ref="form" :schema :state class="space-y-4" @submit="onSubmit">
        <UFormField label="所属分类" name="category_id" required>
          <USelect
            v-model="state.category_id"
            placeholder="请选择所属分类"
            value-key="id"
            label-key="name"
            :items="categoryList || []"
            class="w-full"
          />
        </UFormField>

        <UFormField label="站点名称" name="name" required>
          <UInput
            v-model="state.name"
            placeholder="请输入站点名称"
            class="w-full"
            size="lg"
            :maxlength="12"
            aria-describedby="name"
          >
            <template #trailing>
              <div id="character-count" class="text-xs text-muted tabular-nums" aria-live="polite" role="status">
                {{ state.name?.length || 0 }}/12
              </div>
            </template>
          </UInput>
        </UFormField>

        <UFormField label="网站链接" name="url" required>
          <div class="flex w-full items-center gap-2">
            <UInput
              v-model="state.url"
              placeholder="请输入网站链接"
              class="min-w-0 flex-1"
              size="lg"
              aria-describedby="url"
            />
            <UButton
              icon="ri:search-eye-line"
              label="探测图标"
              size="lg"
              color="primary"
              variant="soft"
              class="shrink-0 cursor-pointer"
              :loading="detecting"
              :disabled="!isUrlValid || detecting"
              @click="detectFavicon"
            />
          </div>
        </UFormField>

        <UFormField label="Logo" name="logo" required>
          <div class="flex w-full items-center gap-2">
            <UInput
              v-model="state.logo"
              placeholder="请输入Logo"
              class="min-w-0 flex-1"
              size="lg"
              aria-describedby="logo"
            />
            <UPopover
              v-if="state.logo"
              mode="hover"
              :open-delay="120"
              :close-delay="80"
              :content="{ side: 'top' }"
              :ui="{ content: 'p-0' }"
            >
              <UButton
                icon="ri:eye-line"
                size="lg"
                color="neutral"
                variant="subtle"
                class="shrink-0 cursor-pointer"
                aria-label="预览 Logo"
              />
              <template #content>
                <div class="flex flex-col items-center gap-2 p-3">
                  <SiteImage :url="state.logo" :size="64" />
                  <span class="text-xs text-muted">Logo 预览</span>
                </div>
              </template>
            </UPopover>
          </div>
        </UFormField>

        <UFormField label="图标颜色" name="color">
          <UInput
            v-model="state.color"
            placeholder="请输入图标颜色"
            class="w-full"
            size="lg"
            aria-describedby="color"
          />
        </UFormField>

        <div class="grid grid-cols-4 place-items-center">
          <UFormField label="置顶" name="pinned">
            <USwitch unchecked-icon="i-lucide-x" checked-icon="i-lucide-check" v-model="state.pinned" />
          </UFormField>
          <UFormField label="vpn" name="vpn">
            <USwitch unchecked-icon="i-lucide-x" checked-icon="i-lucide-check" v-model="state.vpn" />
          </UFormField>
          <UFormField label="推荐" name="recommend">
            <USwitch unchecked-icon="i-lucide-x" checked-icon="i-lucide-check" v-model="state.recommend" />
          </UFormField>
          <UFormField label="常用" name="commonlyUsed">
            <USwitch unchecked-icon="i-lucide-x" checked-icon="i-lucide-check" v-model="state.commonlyUsed" />
          </UFormField>
        </div>

        <UFormField name="desc" label="站点描述">
          <UTextarea
            v-model="state.desc"
            placeholder="请输入站点描述"
            :maxrows="4"
            autoresize
            class="w-full"
            :maxlength="120"
            size="lg"
          />
        </UFormField>

        <UFormField name="tags" label="站点标签" required>
          <UInputTags
            v-model="state.tags"
            :max-length="10"
            placeholder="请输入站点标签"
            size="lg"
            icon="ri:price-tag-3-line"
            class="w-full"
          />
        </UFormField>

        <UFormField name="sort" label="排序" required>
          <UInputNumber v-model="state.sort" placeholder="请输入排序" class="w-full" size="lg" :min="1" :max="9999" />
        </UFormField>
      </UForm>
    </template>

    <template #footer>
      <UButton color="neutral" variant="outline" label="取消" class="cursor-pointer" @click="closeModal" size="lg" />
      <UButton
        color="neutral"
        variant="solid"
        label="确认"
        :loading="loading"
        class="cursor-pointer"
        @click="form?.submit()"
        size="lg"
      />
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { z } from "zod";
import type { WebsiteEdit, CategoryList, Response } from "~/lib/type";
import { RESPONSE_STATUS_CODE } from "~/lib/enum";
import type { FormSubmitEvent } from "@nuxt/ui";
import SiteImage from "~/components/SiteImage/index.vue";

const props = defineProps<{
  modelValue: boolean;
  website?: WebsiteEdit | null;
  categoryList?: CategoryList[];
}>();

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
  success: [];
}>();

const form = useTemplateRef("form");

const toast = useToast();

const hexColorRegex = /^(#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3}))?$/;

// 表单验证模式
const schema = z.object({
  id: z.string().optional(),
  category_id: z.string("请选择所属分类"),
  name: z.string("请输入站点名称").min(1, "站点名称不能为空").max(12, "站点名称不能超过12个字符"),
  url: z.url("请输入正确的站点链接"),
  logo: z.string("请输入Logo"),
  color: z
    .string()
    .regex(hexColorRegex, {
      message: "必须是有效的 HEX 颜色（如 #FF0000 或 #FFF），或留空",
    })
    .optional(),
  tags: z.string().array().nonempty("请输入站点标签"),
  pinned: z.boolean().optional(),
  vpn: z.boolean().optional(),
  recommend: z.boolean().optional(),
  commonlyUsed: z.boolean().optional(),
  desc: z.string().max(100, "站点描述不能超过100个字符").optional().nullable(),
  icon: z.string().max(50, "站点图标不能超过50个字符").optional(),
  sort: z.number(),
});

type Schema = z.output<typeof schema>;

// 定义一个默认值的函数
const getDefaultState = (): Partial<Schema> => ({
  id: undefined,
  category_id: undefined,
  name: undefined,
  url: undefined,
  logo: undefined,
  color: undefined,
  tags: [],
  pinned: false,
  vpn: false,
  recommend: false,
  commonlyUsed: false,
  sort: 1,
  desc: undefined,
  icon: undefined,
});

// 表单数据
const state = reactive<Partial<Schema>>(getDefaultState());

// 加载状态
const loading = ref(false);

// 图标探测状态
const detecting = ref(false);

// 网站链接是否合法（校验通过才允许探测）
const isUrlValid = computed(() => {
  const value = state.url?.trim();
  if (!value) return false;
  return z.url().safeParse(value).success;
});

/**
 * 在浏览器中验证图片是否真实可访问
 * 用 <img> 加载并等待 onload / onerror，天然绕过跨域限制
 */
const testImageAccessible = (url: string, timeout = 6000): Promise<boolean> => {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      resolve(ok);
    };

    const timer = setTimeout(() => finish(false), timeout);
    img.onload = () => finish(img.naturalWidth > 0);
    img.onerror = () => finish(false);
    img.src = url;
  });
};

/**
 * 自动探测网站图标，探测成功则填入 Logo 输入框
 */
const detectFavicon = async () => {
  if (detecting.value || !isUrlValid.value) return;

  detecting.value = true;
  try {
    const { code, msg, data } = await $fetch<Response<{ icons: string[] }>>(
      "/api/websites/favicon",
      { query: { url: state.url } }
    );

    if (code !== RESPONSE_STATUS_CODE.SUCCESS || !data?.icons?.length) {
      toast.add({
        title: msg || "未探测到可用的网站图标",
        color: "error",
        icon: "ri:close-circle-line",
      });
      return;
    }

    // 逐个交给浏览器验证，取第一个真实可访问的地址
    let found: string | null = null;
    for (const icon of data.icons) {
      if (await testImageAccessible(icon)) {
        found = icon;
        break;
      }
    }

    if (found) {
      state.logo = found;
      toast.add({
        title: "图标探测成功",
        description: "已自动填入 Logo，可悬停预览确认",
        color: "success",
        icon: "ri:checkbox-circle-line",
      });
    } else {
      toast.add({
        title: "未探测到可用的网站图标，请手动填写",
        color: "warning",
        icon: "ri:error-warning-line",
      });
    }
  } catch {
    toast.add({
      title: "图标探测失败，请稍后重试",
      color: "error",
      icon: "ri:close-circle-line",
    });
  } finally {
    detecting.value = false;
  }
};

// 重置表单
const resetForm = () => {
  Object.assign(state, getDefaultState());
};

// 模态框状态
const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});

// 监听 website 变化
watch(
  () => props.website,
  (newWebsite) => {
    if (newWebsite) {
      Object.assign(state, newWebsite);
    } else {
      resetForm();
    }
  },
  { immediate: true, deep: true }
);

// 关闭模态框
const closeModal = () => {
  isOpen.value = false;
  resetForm();
};

// 表单提交
async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true;
  try {
    const url = "/api/websites";
    const isAdd = !!state.id;
    const method = isAdd ? "PUT" : "POST";

    await $fetch(url, {
      method,
      body: state,
    }).then(({ code, msg }) => {
      if (code === RESPONSE_STATUS_CODE.SUCCESS) {
        toast.add({
          title: isAdd ? "编辑成功" : "新增成功",
          color: "success",
          icon: "ri:checkbox-circle-line",
        });
        emit("success");
        closeModal();
      } else {
        toast.add({
          title: msg,
          color: "error",
          icon: "ri:close-circle-line",
        });
      }
    });
  } catch {
    // 处理其他错误
    toast.add({
      title: "操作失败",
      color: "error",
      icon: "ri:close-circle-line",
    });
  } finally {
    loading.value = false;
  }
}
</script>
