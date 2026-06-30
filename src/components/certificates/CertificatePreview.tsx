"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import {
  CalendarBlank,
  DownloadSimple,
  SealCheck,
  Trophy,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import type { MockUser } from "@/lib/mock-users";
import type { ProfileAchievement } from "@/components/profile/types";

type CertificatePreviewProps = {
  achievement: ProfileAchievement;
  recipient: Pick<MockUser, "fullName" | "role" | "profileImageUrl">;
};

function toFilename(id: string) {
  return `cortex-certificate-${id}.pdf`;
}

function CertificateLogo() {
  return (
    <div
      className="inline-flex items-center justify-center rounded-2xl px-3 py-2"
      style={{
        border: "1px solid rgba(255,255,255,0.14)",
        backgroundColor: "rgba(255,255,255,0.96)",
        boxShadow: "0 14px 34px rgba(8,43,99,0.18)",
      }}
    >
      <Image
        src="/Logo.svg"
        alt="Cortex Community"
        width={158}
        height={48}
        className="h-auto w-[9.875rem]"
      />
    </div>
  );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

async function getImageDataUrl(src: string): Promise<string | null> {
  try {
    const response = await fetch(src);

    if (!response.ok) {
      return null;
    }

    const blob = await response.blob();

    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string) ?? null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function getImageFormat(dataUrl: string) {
  if (dataUrl.startsWith("data:image/png")) {
    return "PNG";
  }

  if (dataUrl.startsWith("data:image/webp")) {
    return "WEBP";
  }

  return "JPEG";
}

export function CertificatePreview({
  achievement,
  recipient,
}: CertificatePreviewProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadPdf = useCallback(async () => {
    if (isDownloading) {
      return;
    }

    setIsDownloading(true);

    try {
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });
      const pageWidth = 297;
      const pageHeight = 210;
      const recipientRole = recipient.role.charAt(0).toUpperCase() + recipient.role.slice(1);
      const certX = 15;
      const certY = 15;
      const certW = 267;
      const certH = 180;
      const leftPanelW = 70;
      const contentX = 100;
      const contentY = 35;
      const contentW = 160;
      const photoX = 235;
      const photoY = 70;
      const photoW = 28;
      const photoH = 34;
      const descriptionY = 103;
      const metadataX = 100;
      const metadataY = 145;
      const metadataW = 160;
      const metadataH = 30;
      const metadataColW = 36;

      pdf.setFillColor("#FFFFFF");
      pdf.rect(0, 0, pageWidth, pageHeight, "F");

      pdf.setDrawColor("#E9EEF5");
      pdf.setFillColor("#FFFFFF");
      pdf.roundedRect(certX, certY, certW, certH, 4, 4, "FD");

      pdf.setFillColor("#082B63");
      pdf.rect(certX, certY, leftPanelW, certH, "F");

      const logoDots = [
        { x: certX + 12, y: certY + 13, color: "#1E73BE" },
        { x: certX + 17, y: certY + 13, color: "#6FA8DC" },
        { x: certX + 22, y: certY + 13, color: "#F58220" },
        { x: certX + 12, y: certY + 18, color: "#6FA8DC" },
        { x: certX + 17, y: certY + 18, color: "#F58220" },
        { x: certX + 22, y: certY + 18, color: "#1E73BE" },
      ];
      for (const dot of logoDots) {
        pdf.setFillColor(dot.color);
        pdf.circle(dot.x, dot.y, 1.1, "F");
      }

      pdf.setTextColor("#FFFFFF");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(13);
      pdf.text("CORTEX", certX + 29, certY + 15.5);

      pdf.setTextColor("#F58220");
      pdf.setFontSize(8);
      pdf.text("COMMUNITY", certX + 29, certY + 21.5);

      pdf.setTextColor("#FFFFFF");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(16);
      pdf.text("CERTIFIED", certX + 12, certY + 72);

      pdf.setTextColor("#D7E7FB");
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9.5);
      pdf.text(
        pdf.splitTextToSize(
          "Cortex Community recognizes outstanding student learning progress, challenge completion, and community contribution.",
          leftPanelW - 20,
        ),
        certX + 12,
        certY + 82,
      );

      pdf.setFillColor("#0B3F8C");
      pdf.rect(certX + certW - 30, certY, 30, 18, "F");
      pdf.setFillColor("#F8FAFC");
      pdf.roundedRect(certX + certW - 43, certY + 19, 12, 12, 2, 2, "F");
      pdf.setFillColor("#F58220");
      pdf.circle(certX + certW - 47, certY + 30, 1.2, "F");

      pdf.setFillColor("#0B3F8C");
      pdf.roundedRect(certX + 12, certY + certH - 32, leftPanelW - 24, 18, 3, 3, "F");
      pdf.setTextColor("#FFFFFF");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8.5);
      pdf.text(`Awarded by: ${achievement.issuedBy}`, certX + 16, certY + certH - 22);
      pdf.text(`Date: ${achievement.issuedDate}`, certX + 16, certY + certH - 15);

      pdf.setTextColor("#0B3F8C");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.text("CORTEX COMMUNITY", contentX, contentY);

      pdf.setTextColor("#082B63");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(28);
      pdf.text("C E R T I F I C A T E", contentX, contentY + 16);

      pdf.setTextColor("#F58220");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(13);
      pdf.text("OF COMPLETION", contentX, contentY + 27);

      pdf.setTextColor("#6B7280");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.text("PRESENTED TO", contentX, contentY + 45);

      pdf.setTextColor("#082B63");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(22);
      pdf.text(recipient.fullName, contentX, contentY + 58);

      pdf.setTextColor("#6B7280");
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(11);
      pdf.text(recipientRole, contentX, contentY + 67);

      pdf.setDrawColor("#E9EEF5");
      pdf.line(contentX, 95, 225, 95);

      pdf.setTextColor("#1F2937");
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10.5);
      pdf.text(
        pdf.splitTextToSize(achievement.description, 135),
        contentX,
        descriptionY,
      );

      const imageData = recipient.profileImageUrl
        ? await getImageDataUrl(recipient.profileImageUrl)
        : null;

      if (imageData) {
        pdf.setFillColor("#FFFFFF");
        pdf.roundedRect(photoX, photoY, photoW, photoH, 4, 4, "F");
        pdf.addImage(
          imageData,
          getImageFormat(imageData),
          photoX,
          photoY,
          photoW,
          photoH,
        );
        pdf.setDrawColor("#E9EEF5");
        pdf.roundedRect(photoX, photoY, photoW, photoH, 4, 4, "S");
      }

      pdf.setFillColor("#F8FAFC");
      pdf.roundedRect(metadataX, metadataY, metadataW, metadataH, 4, 4, "F");
      pdf.setDrawColor("#E9EEF5");
      pdf.roundedRect(metadataX, metadataY, metadataW, metadataH, 4, 4, "S");

      const columns = [
        { label: "ACHIEVEMENT", value: achievement.title, width: metadataColW },
        { label: "AWARDED BY", value: achievement.issuedBy, width: metadataColW },
        { label: "ISSUE DATE", value: achievement.issuedDate, width: metadataColW - 4 },
        { label: "CERTIFICATE ID", value: achievement.certificateId, width: metadataColW - 4 },
      ];

      let currentX = metadataX + 4;
      for (const column of columns) {
        pdf.setTextColor("#6FA8DC");
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(6.5);
        pdf.text(column.label, currentX, metadataY + 7);

        pdf.setTextColor("#082B63");
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(8);
        pdf.text(
          pdf.splitTextToSize(column.value, column.width),
          currentX,
          metadataY + 13,
        );
        currentX += column.width + 4;
      }

      pdf.setDrawColor("#E9EEF5");
      pdf.line(218, 184, 264, 184);
      pdf.setTextColor("#6B7280");
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.text("AUTHORIZED RECOGNITION", 218, 190);
      pdf.text("Cortex Community Certification", 218, 196);

      pdf.save(toFilename(achievement.certificateId));
    } catch (error) {
      console.error("Certificate PDF download failed:", error);
    } finally {
      setIsDownloading(false);
    }
  }, [achievement.certificateId, achievement.description, achievement.issuedBy, achievement.issuedDate, achievement.title, recipient.fullName, recipient.profileImageUrl, recipient.role, isDownloading]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold text-[#082B63]">Certificate Preview</h2>
          <p className="mt-1 text-sm text-[#1F2937]/65">
            Mock frontend certificate export. No backend verification is connected yet.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => void handleDownloadPdf()}
          disabled={isDownloading}
          className="h-11 w-full rounded-xl bg-[#0B3F8C] px-5 text-white hover:bg-[#082B63] disabled:bg-[#0B3F8C]/70 disabled:text-white sm:w-auto"
        >
          <DownloadSimple size={18} />
          <span>{isDownloading ? "Preparing PDF..." : "Download PDF"}</span>
        </Button>
      </div>

      <div className="scrollbar-hide overflow-x-auto rounded-2xl border border-[#E9EEF5] bg-white p-2 shadow-sm sm:p-4">
        <div
          className="relative mx-auto aspect-[1.6/1] min-w-[720px] overflow-hidden rounded-2xl sm:min-w-[900px]"
          style={{
            backgroundColor: "#FFFFFF",
            color: "#082B63",
            border: "1px solid #E9EEF5",
          }}
        >
          <div
            className="absolute inset-y-0 left-0 w-[28%]"
            style={{ backgroundColor: "#082B63" }}
          />
          <div
            className="absolute left-8 top-8 h-40 w-40 rounded-full blur-3xl"
            style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
          />
          <div
            className="absolute bottom-8 left-10 h-20 w-40 rounded-[28px]"
            style={{
              border: "1px solid rgba(255,255,255,0.12)",
              backgroundColor: "rgba(255,255,255,0.08)",
            }}
          />
          <div
            className="absolute right-12 top-12 h-28 w-28 rounded-full blur-3xl"
            style={{ backgroundColor: "rgba(30,115,190,0.12)" }}
          />
          <div
            className="absolute right-0 top-0 h-24 w-40 rounded-bl-[32px]"
            style={{ backgroundColor: "#0B3F8C" }}
          />
          <div
            className="absolute right-16 top-20 h-12 w-12 rounded-2xl"
            style={{
              border: "1px solid #E9EEF5",
              backgroundColor: "#F8FAFC",
            }}
          />
          <div
            className="absolute right-24 bottom-24 h-10 w-16 rounded-[20px]"
            style={{ backgroundColor: "rgba(245,130,32,0.10)" }}
          />
          <div
            className="absolute right-14 bottom-14 grid grid-cols-4 gap-2"
            style={{ opacity: 0.32 }}
          >
            {Array.from({ length: 12 }).map((_, index) => (
              <span
                key={index}
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: "#1E73BE" }}
              />
            ))}
          </div>

          <div className="relative z-10 flex h-full">
            <div
              className="flex w-[28%] flex-col justify-between px-8 py-8"
              style={{ color: "#FFFFFF" }}
            >
              <CertificateLogo />
              <div className="space-y-4">
                <div
                  className="inline-flex h-14 w-14 items-center justify-center rounded-2xl"
                  style={{
                    border: "1px solid rgba(255,255,255,0.12)",
                    backgroundColor: "rgba(255,255,255,0.10)",
                  }}
                >
                  <SealCheck size={26} weight="fill" />
                </div>
                <p
                  className="text-sm font-normal leading-7"
                  style={{ color: "rgba(255,255,255,0.82)" }}
                >
                  Cortex Community recognizes outstanding student learning progress,
                  challenge completion, and community contribution.
                </p>
              </div>
              <div
                className="space-y-3 text-sm"
                style={{ color: "rgba(255,255,255,0.78)" }}
              >
                <p className="inline-flex items-center gap-2 font-semibold">
                  <Trophy size={16} />
                  Awarded by {achievement.issuedBy}
                </p>
                <p className="inline-flex items-center gap-2 font-semibold">
                  <CalendarBlank size={16} />
                  {achievement.issuedDate}
                </p>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between px-10 py-9">
              <div className="space-y-4">
                <p
                  className="text-sm font-semibold uppercase tracking-[0.35em]"
                  style={{ color: "rgba(11,63,140,0.65)" }}
                >
                  Cortex Community
                </p>
                <h1
                  className="text-5xl font-black tracking-[0.22em]"
                  style={{ color: "#082B63" }}
                >
                  CERTIFICATE
                </h1>
                <p
                  className="text-lg font-semibold uppercase tracking-[0.45em]"
                  style={{ color: "#F58220" }}
                >
                  OF COMPLETION
                </p>
              </div>

              <div className="mt-5 flex items-start gap-6">
                <div className="min-w-0 flex-1 space-y-3">
                  <p
                    className="text-sm font-semibold uppercase tracking-[0.3em]"
                    style={{ color: "rgba(31,41,55,0.50)" }}
                  >
                    Presented to
                  </p>
                  <h2
                    className="text-[42px] font-bold leading-tight"
                    style={{ color: "#082B63" }}
                  >
                    {recipient.fullName}
                  </h2>
                  <p
                    className="text-base font-medium"
                    style={{ color: "rgba(31,41,55,0.65)" }}
                  >
                    {recipient.role.charAt(0).toUpperCase() + recipient.role.slice(1)}
                  </p>
                  <div
                    className="max-w-3xl pt-2"
                    style={{ borderTop: "1px solid #E9EEF5" }}
                  >
                    <p
                      className="pt-4 text-base font-medium leading-7"
                      style={{ color: "rgba(31,41,55,0.75)" }}
                    >
                      {achievement.description}
                    </p>
                  </div>
                </div>

                <div
                  className="relative shrink-0 overflow-hidden rounded-[24px]"
                  style={{
                    width: "100px",
                    height: "124px",
                    border: "1px solid #E9EEF5",
                    backgroundColor: "#FFFFFF",
                    boxShadow: "0 18px 40px rgba(8,43,99,0.10)",
                  }}
                >
                  {recipient.profileImageUrl ? (
                    <Image
                      src={recipient.profileImageUrl}
                      alt={recipient.fullName}
                      width={100}
                      height={124}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center"
                      style={{ backgroundColor: "#0B3F8C", color: "#FFFFFF" }}
                    >
                      <span className="text-2xl font-bold">
                        {getInitials(recipient.fullName)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div
                className="mt-6 rounded-[24px] px-5 py-4"
                style={{
                  borderTop: "1px solid #E9EEF5",
                  borderBottom: "1px solid #E9EEF5",
                  backgroundColor: "rgba(248,250,252,0.70)",
                }}
              >
                <div className="grid grid-cols-4 gap-4">
                  <div className="min-w-0">
                    <p
                      className="text-[11px] font-semibold uppercase tracking-[0.3em]"
                      style={{ color: "rgba(11,63,140,0.58)" }}
                    >
                      Achievement
                    </p>
                    <p
                      className="mt-2 min-w-0 break-words whitespace-normal text-sm font-semibold leading-snug"
                      style={{ color: "#082B63" }}
                    >
                      {achievement.title}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p
                      className="text-[11px] font-semibold uppercase tracking-[0.3em]"
                      style={{ color: "rgba(11,63,140,0.58)" }}
                    >
                      Awarded By
                    </p>
                    <p
                      className="mt-2 min-w-0 break-words whitespace-normal text-sm font-semibold leading-snug"
                      style={{ color: "#082B63" }}
                    >
                      {achievement.issuedBy}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p
                      className="text-[11px] font-semibold uppercase tracking-[0.3em]"
                      style={{ color: "rgba(11,63,140,0.58)" }}
                    >
                      Issue Date
                    </p>
                    <p
                      className="mt-2 min-w-0 break-words whitespace-normal text-sm font-semibold leading-snug"
                      style={{ color: "#082B63" }}
                    >
                      {achievement.issuedDate}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p
                      className="text-[11px] font-semibold uppercase tracking-[0.3em]"
                      style={{ color: "rgba(11,63,140,0.58)" }}
                    >
                      Certificate ID
                    </p>
                    <p
                      className="mt-2 min-w-0 break-all whitespace-normal text-sm font-semibold leading-snug"
                      style={{ color: "#082B63" }}
                    >
                      {achievement.certificateId}
                    </p>
                  </div>
                </div>

                <div
                  className="mt-4 flex items-end justify-between gap-6 pt-4"
                  style={{ borderTop: "1px solid #E9EEF5" }}
                >
                  <div>
                    <p
                      className="text-[11px] font-semibold uppercase tracking-[0.3em]"
                      style={{ color: "rgba(11,63,140,0.58)" }}
                    >
                      Issued By
                    </p>
                    <p
                      className="mt-2 break-words text-base font-semibold leading-snug"
                      style={{ color: "#082B63" }}
                    >
                      {achievement.issuedBy}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className="text-[11px] font-semibold uppercase tracking-[0.3em]"
                      style={{ color: "rgba(11,63,140,0.58)" }}
                    >
                      Authorized Recognition
                    </p>
                    <div
                      className="mt-3 w-48"
                      style={{ borderTop: "1px solid #082B63" }}
                    />
                    <p className="mt-2 text-sm" style={{ color: "rgba(31,41,55,0.70)" }}>
                      Cortex Community Certification
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TODO: Later generate certificates from Spring Boot backend with verified certificate IDs. */}
    </div>
  );
}
