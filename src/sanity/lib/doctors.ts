import type { PortableTextBlock } from "@portabletext/react";
import type { Locale } from "@/i18n/routing";
import { client } from "./client";
import { urlFor } from "./image";

type SanityImageRef = Parameters<typeof urlFor>[0];

// Array-of-image fields can contain a stub entry with no uploaded asset yet
// (e.g. a slot added in Studio but never filled, or a leftover from the
// `image` -> `images` field migration) — urlFor() throws on those, so they
// must be filtered out before building URLs.
function hasAsset(image: SanityImageRef): boolean {
  return typeof image === "object" && image !== null && Boolean((image as { asset?: unknown }).asset);
}

const LOCALIZED_TITLE = `select($locale == "vi" => title, $locale == "zh" => coalesce(titleZh, title), coalesce(titleEn, title))`;
const LOCALIZED_SUBTITLE = `select($locale == "vi" => subtitle, $locale == "zh" => coalesce(subtitleZh, subtitle), coalesce(subtitleEn, subtitle))`;
const LOCALIZED_LANGUAGES = `select($locale == "vi" => languages, $locale == "zh" => coalesce(languagesZh, languages), coalesce(languagesEn, languages))`;
const LOCALIZED_INTRODUCTION = `select($locale == "vi" => introduction, $locale == "zh" => coalesce(introductionZh, introduction), coalesce(introductionEn, introduction))`;
const LOCALIZED_SECTIONS = `sections[]{
  "heading": select($locale == "vi" => heading, $locale == "zh" => coalesce(headingZh, heading), coalesce(headingEn, heading)),
  "body": select($locale == "vi" => body, $locale == "zh" => coalesce(bodyZh, body), coalesce(bodyEn, body))
}`;

export type DoctorItem = {
  id: string;
  name: string;
  title: string;
  imageUrl: string;
  slug: string | null;
};

export type DoctorProfile = {
  id: string;
  name: string;
  title: string;
  subtitle: string | null;
  languages: string | null;
  introduction: PortableTextBlock[];
  imageUrl: string;
  slug: string | null;
};

export type DoctorSection = {
  heading: string;
  body: PortableTextBlock[];
};

export type DoctorDetail = {
  name: string;
  /** Kept so the profile page can redirect a hidden doctor's old link instead of returning 404. */
  hidden: boolean;
  title: string;
  subtitle: string | null;
  languages: string | null;
  imageUrls: string[];
  introduction: PortableTextBlock[];
  sections: DoctorSection[];
  realCustomerImageUrls: string[];
  medicalActivityImageUrls: string[];
};

// `hidden` is the Studio "Ẩn khỏi website" switch: a soft delete that keeps the document, because the
// treatments' reviewedByDoctors references block unpublishing it.
const DOCTORS_QUERY = `*[_type == "doctor" && hidden != true] | order(order asc){
  _id,
  name,
  "title": ${LOCALIZED_TITLE},
  "slug": slug.current,
  images
}`;

export async function getDoctors(locale: Locale): Promise<DoctorItem[]> {
  const doctors = await client.fetch<
    { _id: string; name: string; title: string; slug: string | null; images: SanityImageRef[] }[]
  >(DOCTORS_QUERY, { locale });

  return doctors
    .map((item) => ({ ...item, images: item.images.filter(hasAsset) }))
    .filter((item) => item.images.length > 0)
    .map((item) => ({
      id: item._id,
      name: item.name,
      title: item.title,
      // 800 rather than 590: with fewer than four doctors the homepage cards widen to fill the row.
      imageUrl: urlFor(item.images[0]).width(800).url(),
      slug: item.slug ?? null,
    }));
}

// Same `order asc` as DOCTORS_QUERY so the "Về Chúng Tôi" rows keep the homepage's
// order, but kept separate: the homepage carousel shouldn't fetch full bios it
// never renders.
const DOCTOR_PROFILES_QUERY = `*[_type == "doctor" && hidden != true] | order(order asc){
  _id,
  name,
  "title": ${LOCALIZED_TITLE},
  "subtitle": ${LOCALIZED_SUBTITLE},
  "languages": ${LOCALIZED_LANGUAGES},
  "introduction": ${LOCALIZED_INTRODUCTION},
  "slug": slug.current,
  images
}`;

export async function getDoctorProfiles(locale: Locale): Promise<DoctorProfile[]> {
  const doctors = await client.fetch<
    {
      _id: string;
      name: string;
      title: string;
      subtitle: string | null;
      languages: string | null;
      introduction: PortableTextBlock[] | null;
      slug: string | null;
      images: SanityImageRef[];
    }[]
  >(DOCTOR_PROFILES_QUERY, { locale });

  return doctors
    .map((item) => ({ ...item, images: item.images.filter(hasAsset) }))
    .filter((item) => item.images.length > 0)
    .map((item) => ({
      id: item._id,
      name: item.name,
      title: item.title,
      subtitle: item.subtitle,
      languages: item.languages,
      introduction: item.introduction ?? [],
      imageUrl: urlFor(item.images[0]).width(590).url(),
      slug: item.slug ?? null,
    }));
}

const DOCTOR_BY_SLUG_QUERY = `*[_type == "doctor" && slug.current == $slug][0]{
  name,
  "hidden": hidden == true,
  "title": ${LOCALIZED_TITLE},
  "subtitle": ${LOCALIZED_SUBTITLE},
  "languages": ${LOCALIZED_LANGUAGES},
  "introduction": ${LOCALIZED_INTRODUCTION},
  "sections": ${LOCALIZED_SECTIONS},
  images,
  "realCustomerImages": extraInformation.realCustomerImages,
  "medicalActivityImages": extraInformation.medicalActivityImages
}`;

export async function getDoctorBySlug(slug: string, locale: Locale): Promise<DoctorDetail | null> {
  const item = await client.fetch<{
    name: string;
    hidden: boolean;
    title: string;
    subtitle: string | null;
    languages: string | null;
    introduction: PortableTextBlock[] | null;
    sections: { heading: string | null; body: PortableTextBlock[] | null }[] | null;
    images: SanityImageRef[];
    realCustomerImages: SanityImageRef[] | null;
    medicalActivityImages: SanityImageRef[] | null;
  } | null>(DOCTOR_BY_SLUG_QUERY, { slug, locale });

  if (!item) return null;

  return {
    name: item.name,
    hidden: item.hidden,
    title: item.title,
    subtitle: item.subtitle,
    languages: item.languages,
    imageUrls: item.images.filter(hasAsset).map((image) => urlFor(image).width(590).url()),
    introduction: item.introduction ?? [],
    sections: (item.sections ?? [])
      .filter((section) => section.heading)
      .map((section) => ({ heading: section.heading as string, body: section.body ?? [] })),
    realCustomerImageUrls: (item.realCustomerImages ?? [])
      .filter(hasAsset)
      .map((image) => urlFor(image).width(800).height(600).fit("crop").url()),
    medicalActivityImageUrls: (item.medicalActivityImages ?? [])
      .filter(hasAsset)
      .map((image) => urlFor(image).width(800).height(600).fit("crop").url()),
  };
}
