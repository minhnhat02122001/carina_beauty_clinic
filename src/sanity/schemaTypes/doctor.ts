import { slugify } from "@/lib/slugify";
import { defineArrayMember, defineField, defineType } from "sanity";
import { bodyImage } from "./body-image";

export const doctor = defineType({
  name: "doctor",
  title: "Bác Sĩ",
  type: "document",
  groups: [
    { name: "vietnamese", title: "Tiếng Việt (gốc)", default: true },
    { name: "english", title: "Tiếng Anh" },
    { name: "chinese", title: "Tiếng Trung" },
    { name: "media", title: "Hình ảnh" },
    { name: "metadata", title: "Thông tin khác" },
  ],
  fields: [
    defineField({
      name: "name",
      title: "Tên",
      description: "Tên riêng không được dịch — hiển thị nguyên văn ở mọi ngôn ngữ.",
      type: "string",
      group: "vietnamese",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "title",
      title: "Chức danh",
      description: "VD: BS.CKI. Da liễu",
      type: "string",
      group: "vietnamese",
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "titleEn", title: "Chức danh (Tiếng Anh)", type: "string", group: "english" }),
    defineField({ name: "titleZh", title: "Chức danh (Tiếng Trung)", type: "string", group: "chinese" }),
    defineField({
      name: "subtitle",
      title: "Chức danh phụ",
      description: "VD: Nhà sáng lập & CEO, Carina Beauty Clinic — hiển thị dưới chức danh chính trên trang chi tiết.",
      type: "string",
      group: "vietnamese",
    }),
    defineField({ name: "subtitleEn", title: "Chức danh phụ (Tiếng Anh)", type: "string", group: "english" }),
    defineField({ name: "subtitleZh", title: "Chức danh phụ (Tiếng Trung)", type: "string", group: "chinese" }),
    defineField({
      name: "languages",
      title: "Ngôn ngữ",
      description: "VD: Tiếng Việt & Tiếng Anh",
      type: "string",
      group: "vietnamese",
    }),
    defineField({ name: "languagesEn", title: "Ngôn ngữ (Tiếng Anh)", type: "string", group: "english" }),
    defineField({ name: "languagesZh", title: "Ngôn ngữ (Tiếng Trung)", type: "string", group: "chinese" }),
    defineField({
      name: "introduction",
      title: "Giới thiệu",
      type: "array",
      group: "vietnamese",
      of: [{ type: "block" }, bodyImage],
    }),
    defineField({
      name: "introductionEn",
      title: "Giới thiệu (Tiếng Anh)",
      type: "array",
      group: "english",
      of: [{ type: "block" }, bodyImage],
    }),
    defineField({
      name: "introductionZh",
      title: "Giới thiệu (Tiếng Trung)",
      type: "array",
      group: "chinese",
      of: [{ type: "block" }, bodyImage],
    }),
    defineField({
      name: "sections",
      title: "Các mục thông tin",
      description:
        "Mỗi bác sĩ có thể có thông tin khác nhau — thêm, xóa, đổi tên hoặc sắp xếp lại các mục tùy ý " +
        "(VD: Học vấn, Kinh nghiệm chuyên môn, Chứng chỉ, Giải thưởng, Hoạt động quốc tế...).",
      type: "array",
      group: "vietnamese",
      of: [
        defineArrayMember({
          type: "object",
          name: "profileSection",
          fields: [
            defineField({
              name: "heading",
              title: "Tiêu đề mục",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({ name: "headingEn", title: "Tiêu đề mục (Tiếng Anh)", type: "string" }),
            defineField({ name: "headingZh", title: "Tiêu đề mục (Tiếng Trung)", type: "string" }),
            defineField({
              name: "body",
              title: "Nội dung",
              type: "array",
              of: [{ type: "block" }, bodyImage],
            }),
            defineField({
              name: "bodyEn",
              title: "Nội dung (Tiếng Anh)",
              type: "array",
              of: [{ type: "block" }, bodyImage],
            }),
            defineField({
              name: "bodyZh",
              title: "Nội dung (Tiếng Trung)",
              type: "array",
              of: [{ type: "block" }, bodyImage],
            }),
          ],
          preview: { select: { title: "heading" } },
        }),
      ],
    }),
    defineField({
      name: "images",
      title: "Ảnh (dạng slider — có thể thêm nhiều ảnh)",
      type: "array",
      group: "media",
      of: [{ type: "image", options: { hotspot: true } }],
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: "extraInformation",
      title: "Thông tin bổ sung",
      type: "object",
      group: "media",
      fields: [
        defineField({
          name: "realCustomerImages",
          title: "Khách Hàng Thực Tế",
          type: "array",
          of: [{ type: "image", options: { hotspot: true } }],
        }),
        defineField({
          name: "medicalActivityImages",
          title: "Hoạt động Y khoa & Đào tạo",
          type: "array",
          of: [{ type: "image", options: { hotspot: true } }],
        }),
      ],
    }),
    defineField({
      name: "slug",
      title: "Đường dẫn chi tiết",
      type: "slug",
      group: "metadata",
      options: { source: "name", maxLength: 96, slugify },
    }),
    defineField({
      name: "order",
      title: "Thứ tự",
      description: "Số nhỏ hơn sẽ hiển thị trước trong carousel.",
      type: "number",
      group: "metadata",
      initialValue: 0,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "hidden",
      title: "Ẩn khỏi website",
      description:
        'Bật để gỡ bác sĩ khỏi website mà vẫn giữ dữ liệu: ẩn khỏi danh sách bác sĩ, mục "Tư vấn chuyên môn bởi" của các dịch vụ và sitemap; link hồ sơ cũ sẽ chuyển về trang Đội Ngũ Bác Sĩ. Tắt để hiện lại.',
      type: "boolean",
      group: "metadata",
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "title", media: "images.0", hidden: "hidden" },
    prepare: ({ title, subtitle, media, hidden }) => ({
      title,
      subtitle: hidden ? `Đã ẩn · ${subtitle ?? ""}` : subtitle,
      media,
    }),
  },
});
