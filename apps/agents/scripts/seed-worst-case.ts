import { createPrismaClient } from "@repo/db";
import { z } from "zod";

import { correspondentIdFor, teamIdFor } from "#/team/ids";

const env = z.object({ DATABASE_URL: z.string().min(1) }).parse(process.env);

const prisma = createPrismaClient(env.DATABASE_URL);

const PREFIX = "worst";
const LONG = `${PREFIX}-long`;
const SHORT = `${PREFIX}-short`;
const GLYPHS = `${PREFIX}-glyphs`;

const LONG_URL =
  "https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved";

const LONG_EMAIL = "bartholomew.fitzgerald@northwind-industries-holdings.example.com";

const LONG_SUMMARY = `Carrossel de oito imagens para a campanha "Paramètres de confidentialité et de sécurité" com variações para Instagram, Facebook e LinkedIn, incluindo as legendas revisadas pela equipe jurídica e a versão final aprovada pelo cliente em ${LONG_URL}`;

const MEMBER_NAMES = [
  "Aleksandra Wiśniewska-Kowalczyk, Diretora de Arte e Identidade Visual da Marca",
  "J",
  "🦊 Fox",
  "王秀英",
  "نور الهدى عبد الرحمن",
  "Đặng Thị Ngọc Hân",
  "dana",
  "Benachrichtigungseinstellungen-Spezialistin",
  "María José de la Cruz y Fernández",
  "👩🏽‍💻 Priya",
  "Seán O'Brien-Ó Súilleabháin",
  "<script>alert(1)</script>",
  "Christopher Alexander Montgomery III",
  "Ólafur Darri Ólafsson",
  "Jo",
  "Konstantin Oberhauser-Wettstein",
  "Redator",
  "Redator",
  "Senior Product Design Engineer, Platform Infrastructure",
];

const TEMPLATE_IDS = [
  "tpl-designer",
  "tpl-marketing-strategist",
  "tpl-redator",
  "tpl-seo-researcher",
];

const TICKET_STATUSES = [
  "awaiting_approval",
  "in_progress",
  "open",
  "blocked",
  "done",
  "cancelled",
  "rejected",
] as const;

const TICKET_TITLES = [
  "Q3 Board Deck — FINAL (revised) v12 [approved by legal] para o lançamento da cole",
  "IMG_20250914_183022_HDR_portrait_edited_edited_final_v2_aprovado_pelo_cliente.HEIC",
  "Post",
  "Benachrichtigungseinstellungen für die Datenschutzgrundverordnungskonformität",
  "<b>Negrito</b> &amp; **markdown** que deve aparecer como texto literal",
  "🦊🦊🦊 Três posts para o cardápio de verão 🦊🦊🦊",
  "حملة رمضان لمتجر الحلويات",
];

const ACTIVITY_TYPES = [
  "ACTION_PROPOSED",
  "ACTION_APPROVED",
  "ACTION_EXECUTED",
  "ACTION_REJECTED",
  "ACTION_CHANGES_REQUESTED",
  "ACTION_REVISED",
  "ACTION_NOTIFY",
  "TEAM_CONFIRMED",
  "MEMBER_HIRED",
  "MEMBER_RENAMED",
  "WORKER_PROACTIVE_SUGGESTION",
  "CUSTOMER_INVITED",
  "TICKET_CREATED",
  "SOMETHING_NOBODY_CATEGORISED_YET",
];

const ASSETS = [
  { bytes: 0, kind: "user_upload", mime: "image/png", name: "a.png" },
  {
    bytes: 10 * 1024 * 1024,
    kind: "brand_asset",
    mime: "image/heic",
    name: "IMG_20250914_183022_HDR_portrait_edited_edited.HEIC",
  },
  {
    bytes: 1023,
    kind: "knowledge_doc",
    mime: "text/markdown",
    name: "Q3 Board Deck — FINAL (revised) v12 [approved by legal].md",
  },
  { bytes: 1_048_575, kind: "audio", mime: "audio/mpeg", name: "locução.mp3" },
  { bytes: 1284, kind: "generated_image", mime: "image/webp", name: "" },
  { bytes: 734_003, kind: "knowledge_doc", mime: "application/pdf", name: "Contrato.pdf" },
] as const;

const minutesAgo = (minutes: number): Date => new Date(Date.now() - minutes * 60_000);

const seedCompany = async (
  id: string,
  name: string,
  status: "active" | "onboarding" | "paused",
) => {
  await prisma.organization.create({ data: { id, name, slug: id } });
  await prisma.company.create({ data: { id, name, slug: id, status } });
  await prisma.agentInstance.create({
    data: {
      companyId: id,
      displayName: "Correspondente",
      id: correspondentIdFor(id),
      role: "correspondent",
    },
  });
};

const seedLongCompany = async () => {
  await seedCompany(
    LONG,
    "Wiśniewska-Kowalczyk & Oberhauser-Wettstein Comércio Internacional de Alimentos Orgânicos e Bebidas Artesanais Ltda.",
    "active",
  );
  await prisma.company.update({
    data: {
      brief: {
        audience: "Famílias que compram orgânicos toda semana. ".repeat(11).trim(),
        brand: {
          palette: "#0F172A, #F59E0B, #10B981, #EF4444, #3B82F6, #8B5CF6, #EC4899",
          voice: LONG_URL,
        },
        channels: ["instagram", "facebook", "linkedin", "whatsapp", "web"],
        industry: "Benachrichtigungseinstellungen",
        primaryGoal: LONG_SUMMARY,
      },
    },
    where: { id: LONG },
  });
  await prisma.team.create({
    data: { companyId: LONG, confirmedAt: new Date(), id: teamIdFor(LONG) },
  });

  const members = MEMBER_NAMES.map((displayName, index) => ({
    companyId: LONG,
    displayName,
    id: `${LONG}-member-${index}`,
    promptOverride: index % 3 === 0 ? "Prompt personalizado." : null,
    role: "worker" as const,
    status: index % 5 === 4 ? ("paused" as const) : ("active" as const),
    templateId: TEMPLATE_IDS[index % TEMPLATE_IDS.length],
  }));

  await prisma.agentInstance.createMany({ data: members });

  const tickets = Array.from({ length: 120 }, (_, index) => ({
    agentInstanceId: members[index % members.length]?.id ?? "",
    brief: `${LONG_SUMMARY}\n\n${LONG_SUMMARY}`,
    companyId: LONG,
    id: `${LONG}-ticket-${index}`,
    origin: "customer",
    result: index % 7 === 4 ? { summary: LONG_SUMMARY } : undefined,
    status: TICKET_STATUSES[index % TICKET_STATUSES.length] ?? "open",
    title: TICKET_TITLES[index % TICKET_TITLES.length] ?? "",
    updatedAt: minutesAgo(index === 0 ? 0 : index ** 3),
  }));

  await prisma.ticket.createMany({ data: tickets });

  await prisma.action.createMany({
    data: tickets.map((ticket, index) => ({
      actionType: index % 2 === 0 ? "publish_post" : "worker_deliverable",
      companyId: LONG,
      createdAt: minutesAgo(index === 0 ? 525_600 * 3 : index * 37),
      id: `${LONG}-action-${index}`,
      policy: "require_approval" as const,
      proposed:
        index % 2 === 0
          ? {
              assetIds: [`${LONG}-asset-0`, `${LONG}-asset-1`, "missing-asset"],
              draft: {
                body: `${LONG_SUMMARY}\n\n`.repeat(8).slice(0, 2200),
                callToAction:
                  "Garanta já o seu pelo link na bio antes que o estoque de lançamento acabe neste fim de semana prolongado!",
                hashtags: Array.from({ length: 20 }, (_unused, tag) =>
                  tag === 0
                    ? "customerfeedbackfromenterpriseonboardingprogrammeretrospective".slice(0, 60)
                    : `tag${tag}`,
                ),
                platform: "instagram",
                tone: "acolhedor, urgente, informativo e levemente bem-humorado",
              },
              summary: LONG_SUMMARY,
            }
          : { assetIds: [], summary: index % 4 === 1 ? "" : `Ok\n${LONG_URL}` },
      status: "pending" as const,
      ticketId: ticket.id,
    })),
  });

  await prisma.activityLog.createMany({
    data: Array.from({ length: 130 }, (_, index) => ({
      companyId: LONG,
      createdAt: minutesAgo(index === 0 ? 0 : index ** 3),
      id: `${LONG}-activity-${index}`,
      payload:
        index % 3 === 0 ? { email: LONG_EMAIL, feedback: LONG_SUMMARY, url: LONG_URL } : undefined,
      summary:
        [LONG_SUMMARY, "Ok", `Convite enviado para ${LONG_EMAIL}`, LONG_URL][index % 4] ?? "",
      type: ACTIVITY_TYPES[index % ACTIVITY_TYPES.length] ?? "",
    })),
  });

  await prisma.asset.createMany({
    data: ASSETS.map((asset, index) => ({
      bytes: asset.bytes,
      companyId: LONG,
      id: `${LONG}-asset-${index}`,
      kind: asset.kind,
      metadata: asset.name === "" ? undefined : { name: asset.name },
      mime: asset.mime,
      r2Key: `org_${LONG}/missing-${index}`,
      sha256: `${LONG}-${index}`,
    })),
  });

  const customer = await prisma.user.create({
    data: {
      email: LONG_EMAIL,
      emailVerified: true,
      id: `${LONG}-customer`,
      name: "Aleksandra Wiśniewska-Kowalczyk",
    },
  });

  await prisma.orgMembership.create({
    data: { orgId: LONG, role: "CUSTOMER", userId: customer.id },
  });
};

const seedShortCompany = async () => {
  await seedCompany(SHORT, "J", "onboarding");

  const customer = await prisma.user.create({
    data: { email: "a@b.test", emailVerified: true, id: `${SHORT}-customer`, name: "Jo" },
  });

  await prisma.orgMembership.create({
    data: { orgId: SHORT, role: "CUSTOMER", userId: customer.id },
  });
};

const seedGlyphCompany = async () => {
  await seedCompany(GLYPHS, "🦊 王秀英 Đặng Thị Ngọc Hân", "paused");
  await prisma.agentInstance.create({
    data: {
      companyId: GLYPHS,
      displayName: "Designer",
      id: `${GLYPHS}-member-0`,
      role: "worker",
      templateId: "tpl-designer",
    },
  });
  await prisma.ticket.create({
    data: {
      agentInstanceId: `${GLYPHS}-member-0`,
      brief: "Post",
      companyId: GLYPHS,
      id: `${GLYPHS}-ticket-0`,
      origin: "customer",
      status: "done",
      title: "Post",
    },
  });
};

const reset = async () => {
  const where = { id: { startsWith: PREFIX } };
  await prisma.company.deleteMany({ where });
  await prisma.organization.deleteMany({ where });
  await prisma.user.deleteMany({ where });
};

await reset();

if (!process.argv.includes("--reset")) {
  await seedLongCompany();
  await seedShortCompany();
  await seedGlyphCompany();
  console.log(
    `Worst-case companies seeded. Customer logins: ${LONG_EMAIL}, a@b.test (magic link).`,
  );
}

await prisma.$disconnect();
