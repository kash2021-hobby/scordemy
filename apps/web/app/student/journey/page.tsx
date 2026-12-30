"use client";

import { useI18n } from "../../../lib/i18n-context";

export default function StudentJourneyPage() {
  const { t } = useI18n();
  return (
    <>
      <h1 className="stu-h">{t("navJourney")}</h1>
      <div className="stu-card" style={{ padding: 18, fontSize: 14, color: "#5b6b7e", lineHeight: 1.5 }}>
        {t("journeySoon")}
      </div>
    </>
  );
}
