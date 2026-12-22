import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getPathname, Link } from "@/i18n/navigation";
import { getDoctorBySlug } from "@/sanity/lib/doctors";
import { DoctorDetailView } from "@/components/doctors/doctor-detail";
import type { Metadata } from "next";
import { baseOpenGraph, localizedAlternates } from "@/lib/metadata";

export const generateStaticParams = () => [];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const doctor = await getDoctorBySlug(slug, locale);
  if (!doctor || doctor.hidden) return {};

  return {
    title: doctor.name,
    alternates: localizedAlternates(locale, { pathname: "/about/[slug]", params: { slug } }),
    openGraph: {
      ...baseOpenGraph(locale),
      title: doctor.name,
      ...(doctor.imageUrls.length > 0 && { images: doctor.imageUrls.slice(0, 1) }),
    },
  };
}

export default async function DoctorDetailPage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const [t, doctor] = await Promise.all([getTranslations("DoctorDetail"), getDoctorBySlug(slug, locale)]);

  if (!doctor) notFound();
  // Temporary, not permanent: un-hiding the doctor in Studio must bring the profile back for everyone.
  // next/navigation's redirect because next-intl's doesn't take a #hash; getPathname keeps the locale's slug.
  if (doctor.hidden) redirect(`${getPathname({ locale, href: "/about" })}#doctors`);

  return (
    <div>
      <div className="mx-auto max-w-4xl px-4 sm:px-0">
        <Link
          href={{ pathname: "/about", hash: "doctors" }}
          scroll={false}
          className="mt-8 inline-block text-sm font-bold text-[var(--color-accent-bright)]"
        >
          {t("backToList")}
        </Link>
      </div>
      <DoctorDetailView
        doctor={doctor}
        bookingLabel={t("bookingCta")}
        extraInformationLabel={t("extraInformation")}
        realCustomerImagesLabel={t("realCustomerImages")}
        medicalActivitiesLabel={t("medicalActivities")}
        comingSoonLabel={t("comingSoon")}
        scrollPrevLabel={t("scrollPrev")}
        scrollNextLabel={t("scrollNext")}
        closeImageLabel={t("closeImage")}
        languagesLabel={t("languagesLabel")}
      />
    </div>
  );
}
