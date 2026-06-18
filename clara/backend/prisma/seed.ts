import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const skills = [
  "C++",
  "C",
  "Node.js",
  "Express.js",
  "REST APIs",
  "SOAP",
  "Oracle SQL",
  "Payment Switching",
  "ISO8583",
  "TCP/IP",
  "Redis",
  "ZeroMQ",
  "Linux",
  "GDB",
  "Git"
];

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "tfurqan836@gmail.com" },
    update: {
      name: "Furqan Tariq",
      timezone: "Asia/Karachi"
    },
    create: {
      name: "Furqan Tariq",
      email: "tfurqan836@gmail.com",
      timezone: "Asia/Karachi"
    }
  });

  await prisma.connectedAccount.upsert({
    where: {
      id: "seed-gmail-placeholder"
    },
    update: {
      userId: user.id,
      provider: "GMAIL",
      email: user.email,
      status: "PENDING",
      scopes: []
    },
    create: {
      id: "seed-gmail-placeholder",
      userId: user.id,
      provider: "GMAIL",
      email: user.email,
      status: "PENDING",
      scopes: [],
      metadata: {
        todo: "Implement Gmail OAuth and token storage later."
      }
    }
  });

  await Promise.all(
    skills.map((name) =>
      prisma.userSkill.upsert({
        where: {
          userId_name: {
            userId: user.id,
            name
          }
        },
        update: {},
        create: {
          userId: user.id,
          name
        }
      })
    )
  );

  await prisma.claraMemory.upsert({
    where: {
      userId_key: {
        userId: user.id,
        key: "preferred_roles"
      }
    },
    update: {
      value: ["backend", "C++", "fintech", "payment systems", "API integration", "software engineering"]
    },
    create: {
      userId: user.id,
      key: "preferred_roles",
      value: ["backend", "C++", "fintech", "payment systems", "API integration", "software engineering"]
    }
  });

  await prisma.claraMemory.upsert({
    where: {
      userId_key: {
        userId: user.id,
        key: "notice_period"
      }
    },
    update: {
      value: { days: 45 }
    },
    create: {
      userId: user.id,
      key: "notice_period",
      value: { days: 45 }
    }
  });

  await prisma.claraMemory.upsert({
    where: {
      userId_key: {
        userId: user.id,
        key: "approval_rules"
      }
    },
    update: {
      value: {
        requiresApproval: ["send emails", "message recruiters", "apply to jobs"],
        automaticAllowed: ["classify emails", "update internal statuses", "create summaries", "generate notifications"]
      }
    },
    create: {
      userId: user.id,
      key: "approval_rules",
      value: {
        requiresApproval: ["send emails", "message recruiters", "apply to jobs"],
        automaticAllowed: ["classify emails", "update internal statuses", "create summaries", "generate notifications"]
      }
    }
  });

  await prisma.notification.create({
    data: {
      userId: user.id,
      type: "INFO",
      title: "Clara is ready",
      body: "Initial local workspace seeded. Gmail integration is pending approval and setup."
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
