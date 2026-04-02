"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { getPreferredLanguage, onPreferredLanguageChange } from "@/lib/i18n/client-language";

type Lang = "en" | "ar";

const socialLinks = ["f", "t", "ig", "p"];

const footerCopy = {
  en: {
    description:
      "Your trusted partner in parenting, providing quality products, expert advice, and a supportive community.",
    shopTitle: "Shop",
    supportTitle: "Support",
    companyTitle: "Company",
    shopLinks: ["Baby Monitors", "Nursery Essentials", "Safety Gear", "Mom & Dad Care", "New Arrivals"],
    supportLinks: ["Contact Us", "FAQ", "Shipping Info", "Returns", "Size Guide"],
    companyLinks: ["About Us", "Our Story", "Careers", "Privacy Policy", "Terms of Service"],
    copyright: "(c) 2026 NESTA. All rights reserved.",
  },
  ar: {
    description: "شريكك الموثوق في الرعاية الأسرية مع منتجات عالية الجودة ونصائح عملية ومجتمع داعم.",
    shopTitle: "المتجر",
    supportTitle: "الدعم",
    companyTitle: "الشركة",
    shopLinks: ["مراقبة الطفل", "مستلزمات الحضانة", "معدات السلامة", "رعاية الأم والأب", "وصل حديثا"],
    supportLinks: ["تواصل معنا", "الاسئلة الشائعة", "معلومات الشحن", "الاسترجاع", "دليل المقاسات"],
    companyLinks: ["من نحن", "قصتنا", "الوظائف", "سياسة الخصوصية", "شروط الخدمة"],
    copyright: "(c) 2026 NESTA. جميع الحقوق محفوظة.",
  },
} as const;

function FooterColumn({
  title,
  items,
}: {
  title: string;
  items: readonly string[];
}) {
  return (
    <div>
      <h3 className="text-lg font-extrabold tracking-tight text-[#29457b] md:text-xl">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm text-[#3a4e77]">
        {items.map((item) => (
          <li key={`${title}-${item}`}>
            <Link href="#" className="transition hover:text-[#ff9fa8]">
              {item}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function UserSiteFooter() {
  const [lang, setLang] = useState<Lang>(() => getPreferredLanguage());

  useEffect(() => {
    return onPreferredLanguageChange((nextLang) => {
      setLang(nextLang);
    });
  }, []);

  const copy = footerCopy[lang];

  return (
    <footer dir={lang === "ar" ? "rtl" : "ltr"} className="mt-auto border-t border-[#97d4eb] bg-[#a0e9fd]">
      <div className="mx-auto w-full max-w-7xl px-4 pb-5 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="text-xl font-extrabold tracking-tight text-[#29457b]">NESTA</h3>
            <p className="mt-3 max-w-xs text-sm leading-8 text-[#3a4e77]">{copy.description}</p>
            <div className="mt-4 flex items-center gap-3">
              {socialLinks.map((item) => (
                <Link
                  key={item}
                  href="#"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-sm font-bold text-[#3a4e77] transition hover:bg-[#ff9fa8] hover:text-white"
                >
                  {item}
                </Link>
              ))}
            </div>
          </div>

          <FooterColumn title={copy.shopTitle} items={copy.shopLinks} />
          <FooterColumn title={copy.supportTitle} items={copy.supportLinks} />
          <FooterColumn title={copy.companyTitle} items={copy.companyLinks} />
        </div>

        <div className="mt-10 border-t border-[#9ad9f0] pt-6 text-center text-sm text-[#3a4e77]">{copy.copyright}</div>
      </div>
    </footer>
  );
}
