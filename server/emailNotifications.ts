import { notifyOwner } from "./_core/notification";

/**
 * Email notification templates and service for user role changes
 */

export type RoleChangeNotification = {
  userName: string;
  userEmail: string;
  oldRole: string;
  newRole: string;
  changedByName: string;
};

const roleDisplayNames: Record<string, Record<string, string>> = {
  en: {
    user: "Regular User",
    moderator: "Moderator",
    admin: "Administrator",
  },
  ru: {
    user: "Пользователь",
    moderator: "Модератор",
    admin: "Администратор",
  },
};

/**
 * Generate email content for role promotion
 */
function generatePromotionEmail(data: RoleChangeNotification, lang: string = "en"): { subject: string; body: string } {
  const roleNames = roleDisplayNames[lang] || roleDisplayNames.en;
  const newRoleName = roleNames[data.newRole] || data.newRole;
  
  if (lang === "ru") {
    return {
      subject: `Поздравляем! Вы стали ${newRoleName}`,
      body: `
Уважаемый(ая) ${data.userName},

Мы рады сообщить, что ваша роль в USA Business Directory была повышена до "${newRoleName}".

${data.newRole === "moderator" ? `
Как модератор, вы теперь можете:
• Одобрять и отклонять объявления
• Модерировать отзывы пользователей
• Помогать поддерживать качество контента на платформе
` : ""}
${data.newRole === "admin" ? `
Как администратор, вы теперь имеете полный доступ к:
• Управлению пользователями и их ролями
• Модерации всего контента
• Управлению категориями и настройками платформы
• Просмотру журнала активности
` : ""}

Это изменение было сделано пользователем ${data.changedByName}.

Спасибо за вашу помощь в развитии нашего сообщества!

С уважением,
Команда USA Business Directory
      `.trim(),
    };
  }
  
  return {
    subject: `Congratulations! You are now a ${newRoleName}`,
    body: `
Dear ${data.userName},

We are pleased to inform you that your role on USA Business Directory has been upgraded to "${newRoleName}".

${data.newRole === "moderator" ? `
As a Moderator, you can now:
• Approve and reject business listings
• Moderate user reviews
• Help maintain the quality of content on our platform
` : ""}
${data.newRole === "admin" ? `
As an Administrator, you now have full access to:
• User management and role assignments
• Content moderation across the platform
• Category and platform settings management
• Activity log viewing
` : ""}

This change was made by ${data.changedByName}.

Thank you for helping us build a better community!

Best regards,
USA Business Directory Team
    `.trim(),
  };
}

/**
 * Generate email content for role demotion
 */
function generateDemotionEmail(data: RoleChangeNotification, lang: string = "en"): { subject: string; body: string } {
  const roleNames = roleDisplayNames[lang] || roleDisplayNames.en;
  const oldRoleName = roleNames[data.oldRole] || data.oldRole;
  const newRoleName = roleNames[data.newRole] || data.newRole;
  
  if (lang === "ru") {
    return {
      subject: `Изменение вашей роли в USA Business Directory`,
      body: `
Уважаемый(ая) ${data.userName},

Сообщаем вам, что ваша роль в USA Business Directory была изменена с "${oldRoleName}" на "${newRoleName}".

Если у вас есть вопросы относительно этого изменения, пожалуйста, свяжитесь с администратором.

С уважением,
Команда USA Business Directory
      `.trim(),
    };
  }
  
  return {
    subject: `Your role has been changed on USA Business Directory`,
    body: `
Dear ${data.userName},

We are writing to inform you that your role on USA Business Directory has been changed from "${oldRoleName}" to "${newRoleName}".

If you have any questions about this change, please contact an administrator.

Best regards,
USA Business Directory Team
    `.trim(),
  };
}

/**
 * Send notification for role change
 * Uses the built-in notification system to alert the owner
 * In a production environment, this would integrate with an email service
 */
export async function sendRoleChangeNotification(data: RoleChangeNotification, lang: string = "en"): Promise<boolean> {
  const roleHierarchy: Record<string, number> = {
    user: 0,
    moderator: 1,
    admin: 2,
  };
  
  const isPromotion = roleHierarchy[data.newRole] > roleHierarchy[data.oldRole];
  const emailContent = isPromotion 
    ? generatePromotionEmail(data, lang)
    : generateDemotionEmail(data, lang);
  
  // Log the notification (in production, this would send an actual email)
  console.log(`[Email Notification] ${isPromotion ? "Promotion" : "Demotion"} notification for ${data.userName}`);
  console.log(`Subject: ${emailContent.subject}`);
  
  // Notify the owner about the role change
  try {
    await notifyOwner({
      title: `Role Change: ${data.userName}`,
      content: `${data.userName} (${data.userEmail}) role changed from ${data.oldRole} to ${data.newRole} by ${data.changedByName}.`,
    });
    return true;
  } catch (error) {
    console.error("[Email Notification] Failed to send notification:", error);
    return false;
  }
}

/**
 * Send welcome email when a user is first promoted to staff
 */
export async function sendWelcomeStaffEmail(data: Omit<RoleChangeNotification, "oldRole">, lang: string = "en"): Promise<boolean> {
  return sendRoleChangeNotification({ ...data, oldRole: "user" }, lang);
}
