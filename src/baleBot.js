const TelegramBot = require('node-telegram-bot-api');

// 🔑 توکن ربات خود را اینجا قرار دهید
const TOKEN = '287297957:NGSck-whs_xD0g7rK6d5Zi6aO0T60yhQdEM';

// ساخت ربات با اتصال به API بله
const bot = new TelegramBot(TOKEN, {
  polling: true,
  baseApiUrl: 'https://tapi.bale.ai'  // آدرس API پیام‌رسان بله
});

// =====================================
//  پاسخ به دستور /start
// =====================================
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const name = msg.from.first_name || 'کاربر';

  const welcomeText = `سلام ${name} 👋\n\nیکی از گزینه‌های زیر را انتخاب کنید:`;

  // ساخت دکمه‌های شیشه‌ای (inline keyboard)
  const keyboard = {
    reply_markup: {
      inline_keyboard: [
        [{ text: '🟢 گزینه اول',   callback_data: 'opt_1' }],
        [{ text: '🔵 گزینه دوم',  callback_data: 'opt_2' }],
        [{ text: '🟡 گزینه سوم',  callback_data: 'opt_3' }]
      ]
    }
  };

  bot.sendMessage(chatId, welcomeText, keyboard);
});

// =====================================
//  مدیریت کلیک روی دکمه‌ها
// =====================================
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const data   = query.data;
  const user   = query.from;

  // بستن حالت "در حال بارگذاری" روی دکمه
  await bot.answerCallbackQuery(query.id, { text: '⏳ در حال پردازش...' });

  try {
    let responseText = '';

    // اجرای تابع مربوط به هر گزینه
    switch (data) {
      case 'opt_1':
        responseText = await optionOne(user);
        break;
      case 'opt_2':
        responseText = await optionTwo(user);
        break;
      case 'opt_3':
        responseText = await optionThree(user);
        break;
      default:
        responseText = '❌ گزینه نامعتبر!';
    }

    // ارسال پاسخ به کاربر
    await bot.sendMessage(chatId, responseText);

  } catch (err) {
    console.error('خطا:', err);
    await bot.sendMessage(chatId, '❌ خطایی رخ داد، دوباره تلاش کنید.');
  }
});

// =====================================
//  توابع هر گزینه (اینجا رو سفارشی کن)
// =====================================

async function optionOne(user) {
  // 👇 منطق دلخواه شما (تماس با API، دیتابیس، محاسبه و...)
  // const result = await someApiCall();
  // const data   = await db.query(...);

  return (
    `✅ شما گزینه اول را انتخاب کردید\n\n` +
    `👤 نام: ${user.first_name || 'ناشناس'}\n` +
    `🆔 شناسه: ${user.id}\n\n` +
    `این نتیجه تابع اول است 🎉`
  );
}

async function optionTwo(user) {
  return (
    `✅ شما گزینه دوم را انتخاب کردید\n\n` +
    `🕓 زمان: ${new Date().toLocaleString('fa-IR')}\n\n` +
    `این نتیجه تابع دوم است 🚀`
  );
}

async function optionThree(user) {
  return (
    `✅ شما گزینه سوم را انتخاب کردید\n\n` +
    `📊 یک پیام سفارشی برای ${user.first_name || 'شما'}!`
  );
}

// =====================================
//  مدیریت خطاها
// =====================================
bot.on('polling_error', (err) => console.error('❌ Polling error:', err.message));

console.log('🤖 ربات بله با موفقیت راه‌اندازی شد...');