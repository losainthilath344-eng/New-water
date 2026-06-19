/* =========================================================
   ONE Water — by Losa
   script.js  (shared by index.html + admin.html)

   ⚠️  DATA LAYER — MVP uses localStorage.
   ----------------------------------------------------------
   All order data is stored in the browser via localStorage
   under the key ONE_WATER_ORDERS. This is for testing only.

   👉 TO GO TO PRODUCTION, replace the four functions in the
      "DATA LAYER" section below (getOrders / saveOrder /
      updateOrder / deleteOrder) with real backend calls.

   Example (Firebase Firestore):
      import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc }
        from "firebase/firestore";
      async function saveOrder(order) {
        await addDoc(collection(db, "orders"), order);
      }

   Example (Node.js / MongoDB REST API):
      async function getOrders() {
        const res = await fetch("/api/orders");
        return res.json();
      }
      async function saveOrder(order) {
        await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(order)
        });
      }
   ========================================================= */

/* ===================== CONFIG ===================== */
const CURRENCY = "₭"; // Lao Kip
const STORAGE_KEY = "ONE_WATER_ORDERS";

// Order statuses are stored EXACTLY as the spec requires:
const STATUS = {
  PAID:   "Paid",    // ຈ່າຍແລ້ວ
  UNPAID: "Unpaid"   // ບໍ່ທັນຈ່າຍ
};
const STATUS_LAO = {
  Paid:   "ຈ່າຍແລ້ວ",
  Unpaid: "ບໍ່ທັນຈ່າຍ"
};

// Product catalog (single source of truth, used to render the grid)
// "img" points to the photo file in this folder. "emoji" is a fallback
// shown only if the image is missing.
const PRODUCTS = [
  { id: "one-330",  name: "ONE Pure 330ml",  size: "330 ml",  img: "ep1.png", emoji: "💧", price: 5000,  tag: "Mini",       desc: "Pocket-size bottle. Perfect for kids and on-the-go." },
  { id: "one-600",  name: "ONE Pure 600ml",  size: "600 ml",  img: "ep2.png",            emoji: "🫗", price: 7000,  tag: "Bestseller", desc: "The everyday favourite. Crisp, clean, refreshing." },
  { id: "one-1500", name: "ONE Pure 1.5L",   size: "1500 ml", img: "ep3.png",            emoji: "🧊", price: 12000, tag: "Family",     desc: "Big bottle for home, office and the gym." },
];

/* =========================================================
   I18N — Language packs (Lao / Thai / English)
   To add a language: copy a block and translate the values.
   ========================================================= */
const LANG_KEY = "ONE_WATER_LANG";
const LANGS = { lo: "ລາວ", th: "ไทย", en: "EN" };
let currentLang = localStorage.getItem(LANG_KEY) || "en";

const I18N = {
  en: {
    "nav.home": "Home", "nav.products": "Products", "nav.about": "About",
    "nav.contact": "Contact", "nav.admin": "Admin",
    "hero.eyebrow": "Pure mineral hydration",
    "hero.title": 'Drink the <span class="grad-text">future</span><br/>of water.',
    "hero.lead": "ONE Water is crafted for those who want more than hydration — a clean, weightless taste with an effortless, premium feel.",
    "hero.stat1": "pH balanced", "hero.stat2": "Recyclable", "hero.stat3": "Delivery",
    "btn.order": "Order Now", "btn.discover": "Discover ONE",
    "products.eyebrow": "Our Collection", "products.title": "Choose your ONE",
    "products.sub": "Premium water, delivered cold to your door.",
    "about.tagline": "Source. Purity. Taste.",
    "about.eyebrow": "About Losa", "about.title": "Water, reimagined.",
    "about.text": "Losa ONE Water is sourced and purified through a multi-stage process to deliver a crisp, weightless finish. Every bottle is designed to feel as premium as it tastes — clean lines, refreshing blues, zero compromise.",
    "about.li1": "Multi-stage purification & mineral balancing",
    "about.li2": "Sleek, fully recyclable packaging",
    "about.li3": "Fast local delivery across the city",
    "contact.title": "Stay hydrated with us",
    "contact.text": "Questions about an order? Reach us anytime.",
    "contact.btn": "Message us on Facebook · Onewater",
    "footer.rights": "All rights reserved.", "footer.admin": "Admin Dashboard →",
    "modal.checkout": "Checkout", "field.name": "Full name", "field.phone": "Phone number",
    "field.address": "Delivery address", "field.qty": "Quantity",
    "ph.name": "e.g. Somchai P.", "ph.phone": "e.g. 020 5555 5555", "ph.address": "Street, village, city",
    "modal.paymethod": "Payment method",
    "pay.qr.title": "Pay via QR Code",
    "pay.qr.note": 'Online · status saved as <em>Paid (ຈ່າຍແລ້ວ)</em>',
    "pay.cash.title": "Pay Later / Cash on Delivery",
    "pay.cash.note": 'Offline · status saved as <em>Unpaid (ບໍ່ທັນຈ່າຍ)</em>',
    "btn.continue": "Continue", "qr.title": "Scan to pay",
    "qr.hint": "Scan the QR code with your banking app, then confirm.",
    "qr.total": "Total:", "btn.back": "← Back", "btn.confirm": "Confirm Payment",
    "btn.print": "Print", "btn.done": "Done",
    "err.fields": "Please fill in your name, phone and address.",
    "toast.paid": "✅ Payment confirmed — order saved as Paid",
    "toast.unpaid": "🧾 Order placed — pay on delivery (Unpaid)",
    "rc.date": "Date", "rc.customer": "Customer", "rc.phone": "Phone", "rc.address": "Address",
    "rc.item": "Item", "rc.payment": "Payment", "rc.status": "Status", "rc.total": "Total",
    "method.qr": "QR Code (Online)", "method.cash": "Cash on Delivery",
    "admin.storefront": "← Storefront", "admin.refresh": "↻ Refresh", "admin.clearAll": "Clear All",
    "admin.stat.total": "Total Orders", "admin.stat.paid": "Paid Orders", "admin.stat.unpaid": "Unpaid Orders",
    "admin.stat.revenue": "Revenue Collected", "admin.stat.pending": "Pending Amount",
    "admin.paidTitle": "Paid Orders", "admin.unpaidTitle": "Pending / Unpaid Orders",
    "th.order": "Order", "th.customer": "Customer", "th.item": "Item", "th.payment": "Payment",
    "th.amount": "Amount", "th.status": "Status", "th.actions": "Actions",
    "admin.emptyPaid": "No paid orders yet.", "admin.emptyUnpaid": "No pending orders yet.",
    "admin.markPaid": "✓ Mark Paid", "admin.delete": "Delete",
    "admin.confirmClear": "Delete ALL orders? This cannot be undone.", "admin.cleared": "All orders cleared",
    "admin.markedPaid": "Order marked as Paid", "admin.confirmDel": "Delete this order?",
    "admin.deleted": "Order deleted", "admin.refreshed": "Refreshed",
    "prod.one-330.tag": "Mini",       "prod.one-330.desc": "Pocket-size bottle. Perfect for kids and on-the-go.",
    "prod.one-600.tag": "Bestseller", "prod.one-600.desc": "The everyday favourite. Crisp, clean, refreshing.",
    "prod.one-1500.tag": "Family",    "prod.one-1500.desc": "Big bottle for home, office and the gym.",
  },
  lo: {
    "nav.home": "ໜ້າຫຼັກ", "nav.products": "ສິນຄ້າ", "nav.about": "ກ່ຽວກັບ",
    "nav.contact": "ຕິດຕໍ່", "nav.admin": "ແອັດມິນ",
    "hero.eyebrow": "ນ້ຳແຮ່ບໍລິສຸດ",
    "hero.title": 'ດື່ມ<span class="grad-text">ອະນາຄົດ</span><br/>ຂອງນ້ຳ.',
    "hero.lead": "ONE Water ສ້າງຂຶ້ນສຳລັບຄົນທີ່ຕ້ອງການຫຼາຍກວ່າການດັບກະຫາຍ — ລົດຊາດສະອາດ ເບົາສະບາຍ ແລະ ຫຼູຫຼາ.",
    "hero.stat1": "ສົມດຸນ pH", "hero.stat2": "ຣີໄຊເຄິນໄດ້", "hero.stat3": "ສົ່ງເຖິງທີ່",
    "btn.order": "ສັ່ງຊື້ດຽວນີ້", "btn.discover": "ຮູ້ຈັກ ONE",
    "products.eyebrow": "ຄໍເລັກຊັນຂອງພວກເຮົາ", "products.title": "ເລືອກ ONE ຂອງທ່ານ",
    "products.sub": "ນ້ຳພຣີມຽມ ສົ່ງເຖິງປະຕູບ້ານທ່ານ.",
    "about.tagline": "ແຫຼ່ງນ້ຳ. ບໍລິສຸດ. ລົດຊາດ.",
    "about.eyebrow": "ກ່ຽວກັບ Losa", "about.title": "ນ້ຳ, ໃນຮູບແບບໃໝ່.",
    "about.text": "Losa ONE Water ຖືກກັ່ນຕອງຜ່ານຫຼາຍຂັ້ນຕອນ ເພື່ອໃຫ້ໄດ້ລົດຊາດສົດຊື່ນ ເບົາສະບາຍ. ທຸກໆຂວດຖືກອອກແບບໃຫ້ຮູ້ສຶກພຣີມຽມເທົ່າກັບລົດຊາດ.",
    "about.li1": "ການກັ່ນຕອງຫຼາຍຂັ້ນຕອນ ແລະ ສົມດຸນແຮ່ທາດ",
    "about.li2": "ບັນຈຸພັນທີ່ທັນສະໄໝ ຣີໄຊເຄິນໄດ້ 100%",
    "about.li3": "ສົ່ງດ່ວນທົ່ວເມືອງ",
    "contact.title": "ດື່ມນ້ຳໄປກັບພວກເຮົາ",
    "contact.text": "ມີຄຳຖາມກ່ຽວກັບການສັ່ງຊື້? ຕິດຕໍ່ພວກເຮົາໄດ້ຕະຫຼອດ.",
    "contact.btn": "ສົ່ງຂໍ້ຄວາມຫາພວກເຮົາ · Onewater",
    "footer.rights": "ສงวนລິຂະສິດ.", "footer.admin": "ໜ້າແອັດມິນ →",
    "modal.checkout": "ຊຳລະເງິນ", "field.name": "ຊື່ ແລະ ນາມສະກຸນ", "field.phone": "ເບີໂທລະສັບ",
    "field.address": "ທີ່ຢູ່ສົ່ງ", "field.qty": "ຈຳນວນ",
    "ph.name": "ຕົວຢ່າງ: ສົມໃຈ", "ph.phone": "ຕົວຢ່າງ: 020 5555 5555", "ph.address": "ຖະໜົນ, ບ້ານ, ເມືອງ",
    "modal.paymethod": "ວິທີຊຳລະ",
    "pay.qr.title": "ຈ່າຍຜ່ານ QR Code",
    "pay.qr.note": 'ອອນລາຍ · ບັນທຶກສະຖານະເປັນ <em>ຈ່າຍແລ້ວ</em>',
    "pay.cash.title": "ຈ່າຍປາຍທາງ / ເງິນສົດ",
    "pay.cash.note": 'ປາຍທາງ · ບັນທຶກສະຖານະເປັນ <em>ບໍ່ທັນຈ່າຍ</em>',
    "btn.continue": "ດຳເນີນຕໍ່", "qr.title": "ສະແກນເພື່ອຈ່າຍ",
    "qr.hint": "ສະແກນ QR Code ດ້ວຍແອັບທະນາຄານ ແລ້ວຢືນຢັນ.",
    "qr.total": "ລວມ:", "btn.back": "← ກັບຄືນ", "btn.confirm": "ຢືນຢັນການຈ່າຍ",
    "btn.print": "ພິມ", "btn.done": "ສຳເລັດ",
    "err.fields": "ກະລຸນາປ້ອນຊື່, ເບີໂທ ແລະ ທີ່ຢູ່.",
    "toast.paid": "✅ ຢືນຢັນການຈ່າຍແລ້ວ — ບັນທຶກເປັນ ຈ່າຍແລ້ວ",
    "toast.unpaid": "🧾 ສັ່ງຊື້ສຳເລັດ — ຈ່າຍປາຍທາງ (ບໍ່ທັນຈ່າຍ)",
    "rc.date": "ວັນທີ", "rc.customer": "ລູກຄ້າ", "rc.phone": "ເບີໂທ", "rc.address": "ທີ່ຢູ່",
    "rc.item": "ສິນຄ້າ", "rc.payment": "ການຊຳລະ", "rc.status": "ສະຖານະ", "rc.total": "ລວມທັງໝົດ",
    "method.qr": "QR Code (ອອນລາຍ)", "method.cash": "ເງິນສົດປາຍທາງ",
    "admin.storefront": "← ໜ້າຮ້ານ", "admin.refresh": "↻ ໂຫຼດໃໝ່", "admin.clearAll": "ລຶບທັງໝົດ",
    "admin.stat.total": "ອໍເດີທັງໝົດ", "admin.stat.paid": "ຈ່າຍແລ້ວ", "admin.stat.unpaid": "ຍັງບໍ່ທັນຈ່າຍ",
    "admin.stat.revenue": "ຍອດເງິນທີ່ໄດ້ຮັບ", "admin.stat.pending": "ຍອດຄ້າງຈ່າຍ",
    "admin.paidTitle": "ອໍເດີທີ່ຈ່າຍແລ້ວ", "admin.unpaidTitle": "ອໍເດີຄ້າງຈ່າຍ / ບໍ່ທັນຈ່າຍ",
    "th.order": "ອໍເດີ", "th.customer": "ລູກຄ້າ", "th.item": "ສິນຄ້າ", "th.payment": "ການຊຳລະ",
    "th.amount": "ຈຳນວນເງິນ", "th.status": "ສະຖານະ", "th.actions": "ຈັດການ",
    "admin.emptyPaid": "ຍັງບໍ່ມີອໍເດີທີ່ຈ່າຍແລ້ວ.", "admin.emptyUnpaid": "ຍັງບໍ່ມີອໍເດີຄ້າງຈ່າຍ.",
    "admin.markPaid": "✓ ໝາຍວ່າຈ່າຍແລ້ວ", "admin.delete": "ລຶບ",
    "admin.confirmClear": "ລຶບອໍເດີທັງໝົດ? ບໍ່ສາມາດກູ້ຄືນໄດ້.", "admin.cleared": "ລຶບອໍເດີທັງໝົດແລ້ວ",
    "admin.markedPaid": "ໝາຍວ່າຈ່າຍແລ້ວ", "admin.confirmDel": "ລຶບອໍເດີນີ້?",
    "admin.deleted": "ລຶບອໍເດີແລ້ວ", "admin.refreshed": "ໂຫຼດໃໝ່ແລ້ວ",
    "prod.one-330.tag": "ນ້ອຍ",   "prod.one-330.desc": "ຂວດຂະໜາດນ້ອຍ ເໝາະສຳລັບເດັກ ແລະ ພົກພາ.",
    "prod.one-600.tag": "ຂາຍດີ",  "prod.one-600.desc": "ຂາຍດີປະຈຳວັນ ສົດ ສະອາດ ຊື່ນໃຈ.",
    "prod.one-1500.tag": "ຄອບຄົວ", "prod.one-1500.desc": "ຂວດໃຫຍ່ ສຳລັບເຮືອນ ຫ້ອງການ ແລະ ຍິມ.",
  },
  th: {
    "nav.home": "หน้าแรก", "nav.products": "สินค้า", "nav.about": "เกี่ยวกับ",
    "nav.contact": "ติดต่อ", "nav.admin": "แอดมิน",
    "hero.eyebrow": "น้ำแร่บริสุทธิ์",
    "hero.title": 'ดื่ม<span class="grad-text">อนาคต</span><br/>ของน้ำ.',
    "hero.lead": "ONE Water สร้างขึ้นเพื่อคนที่ต้องการมากกว่าการดับกระหาย — รสชาติสะอาด เบาสบาย และให้ความรู้สึกพรีเมียม",
    "hero.stat1": "สมดุล pH", "hero.stat2": "รีไซเคิลได้", "hero.stat3": "จัดส่ง",
    "btn.order": "สั่งซื้อเลย", "btn.discover": "รู้จัก ONE",
    "products.eyebrow": "คอลเลกชันของเรา", "products.title": "เลือก ONE ของคุณ",
    "products.sub": "น้ำพรีเมียม ส่งเย็นถึงหน้าบ้านคุณ",
    "about.tagline": "แหล่งน้ำ. บริสุทธิ์. รสชาติ.",
    "about.eyebrow": "เกี่ยวกับ Losa", "about.title": "น้ำ ในนิยามใหม่",
    "about.text": "Losa ONE Water ผ่านการกรองหลายขั้นตอน เพื่อรสชาติสดชื่นและเบาสบาย ทุกขวดออกแบบมาให้รู้สึกพรีเมียมเทียบเท่ารสชาติ — เส้นสายสะอาดตา โทนสีฟ้าสดชื่น ไม่มีประนีประนอม",
    "about.li1": "กรองหลายขั้นตอนและปรับสมดุลแร่ธาตุ",
    "about.li2": "บรรจุภัณฑ์ทันสมัย รีไซเคิลได้ 100%",
    "about.li3": "จัดส่งด่วนทั่วเมือง",
    "contact.title": "ดื่มน้ำไปกับเรา",
    "contact.text": "มีคำถามเกี่ยวกับคำสั่งซื้อ? ติดต่อเราได้ตลอด",
    "contact.btn": "ทักเราที่ Facebook · Onewater",
    "footer.rights": "สงวนลิขสิทธิ์", "footer.admin": "หน้าแอดมิน →",
    "modal.checkout": "ชำระเงิน", "field.name": "ชื่อ-นามสกุล", "field.phone": "เบอร์โทรศัพท์",
    "field.address": "ที่อยู่จัดส่ง", "field.qty": "จำนวน",
    "ph.name": "เช่น สมชาย", "ph.phone": "เช่น 020 5555 5555", "ph.address": "ถนน, หมู่บ้าน, เมือง",
    "modal.paymethod": "วิธีชำระเงิน",
    "pay.qr.title": "จ่ายผ่าน QR Code",
    "pay.qr.note": 'ออนไลน์ · บันทึกสถานะเป็น <em>จ่ายแล้ว (ຈ່າຍແລ້ວ)</em>',
    "pay.cash.title": "เก็บเงินปลายทาง / เงินสด",
    "pay.cash.note": 'ปลายทาง · บันทึกสถานะเป็น <em>ยังไม่จ่าย (ບໍ່ທັນຈ່າຍ)</em>',
    "btn.continue": "ดำเนินการต่อ", "qr.title": "สแกนเพื่อจ่าย",
    "qr.hint": "สแกน QR Code ด้วยแอปธนาคาร แล้วกดยืนยัน",
    "qr.total": "รวม:", "btn.back": "← ย้อนกลับ", "btn.confirm": "ยืนยันการชำระเงิน",
    "btn.print": "พิมพ์", "btn.done": "เสร็จสิ้น",
    "err.fields": "กรุณากรอกชื่อ เบอร์โทร และที่อยู่",
    "toast.paid": "✅ ยืนยันการชำระแล้ว — บันทึกเป็น จ่ายแล้ว",
    "toast.unpaid": "🧾 สั่งซื้อสำเร็จ — เก็บเงินปลายทาง (ยังไม่จ่าย)",
    "rc.date": "วันที่", "rc.customer": "ลูกค้า", "rc.phone": "เบอร์โทร", "rc.address": "ที่อยู่",
    "rc.item": "สินค้า", "rc.payment": "การชำระเงิน", "rc.status": "สถานะ", "rc.total": "รวมทั้งหมด",
    "method.qr": "QR Code (ออนไลน์)", "method.cash": "เก็บเงินปลายทาง",
    "admin.storefront": "← หน้าร้าน", "admin.refresh": "↻ โหลดใหม่", "admin.clearAll": "ลบทั้งหมด",
    "admin.stat.total": "ออเดอร์ทั้งหมด", "admin.stat.paid": "จ่ายแล้ว", "admin.stat.unpaid": "ยังไม่จ่าย",
    "admin.stat.revenue": "ยอดเงินที่ได้รับ", "admin.stat.pending": "ยอดค้างชำระ",
    "admin.paidTitle": "ออเดอร์ที่จ่ายแล้ว", "admin.unpaidTitle": "ออเดอร์ค้างชำระ / ยังไม่จ่าย",
    "th.order": "ออเดอร์", "th.customer": "ลูกค้า", "th.item": "สินค้า", "th.payment": "การชำระเงิน",
    "th.amount": "จำนวนเงิน", "th.status": "สถานะ", "th.actions": "จัดการ",
    "admin.emptyPaid": "ยังไม่มีออเดอร์ที่จ่ายแล้ว", "admin.emptyUnpaid": "ยังไม่มีออเดอร์ค้างชำระ",
    "admin.markPaid": "✓ ทำเป็นจ่ายแล้ว", "admin.delete": "ลบ",
    "admin.confirmClear": "ลบออเดอร์ทั้งหมด? ไม่สามารถกู้คืนได้", "admin.cleared": "ลบออเดอร์ทั้งหมดแล้ว",
    "admin.markedPaid": "ทำเป็นจ่ายแล้ว", "admin.confirmDel": "ลบออเดอร์นี้?",
    "admin.deleted": "ลบออเดอร์แล้ว", "admin.refreshed": "โหลดใหม่แล้ว",
    "prod.one-330.tag": "เล็ก",     "prod.one-330.desc": "ขวดเล็กพกพา เหมาะสำหรับเด็กและพกพา",
    "prod.one-600.tag": "ขายดี",    "prod.one-600.desc": "ยอดนิยมประจำวัน สด สะอาด ชื่นใจ",
    "prod.one-1500.tag": "ครอบครัว", "prod.one-1500.desc": "ขวดใหญ่ สำหรับบ้าน ออฟฟิศ และยิม",
  },
};

// Translate a key for the active language (falls back to English, then the key)
function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
}

// Apply translations to every [data-i18n] element on the page
function applyTranslations() {
  document.documentElement.lang = currentLang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-html]").forEach(el => {
    el.innerHTML = t(el.getAttribute("data-i18n-html"));
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph")));
  });
  const label = document.getElementById("langCurrent");
  if (label) label.textContent = LANGS[currentLang];
}

function setLang(lang) {
  if (!I18N[lang]) return;
  currentLang = lang;
  localStorage.setItem(LANG_KEY, lang);
  applyTranslations();
  // Re-render dynamic content that lives outside [data-i18n]
  if (document.getElementById("productGrid")) renderProducts();
  if (document.getElementById("paidTableBody")) renderAdmin();
  if (currentProduct && document.getElementById("checkoutModal").classList.contains("open")) {
    renderSummary();
  }
}

/* =========================================================
   DATA LAYER  (replace with real backend in production)
   ========================================================= */
function getOrders() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function persistAll(orders) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function saveOrder(order) {
  const orders = getOrders();
  orders.unshift(order); // newest first
  persistAll(orders);
}

function updateOrder(id, changes) {
  const orders = getOrders().map(o => (o.id === id ? { ...o, ...changes } : o));
  persistAll(orders);
}

function deleteOrder(id) {
  persistAll(getOrders().filter(o => o.id !== id));
}
/* ===================== END DATA LAYER ===================== */


/* ===================== HELPERS ===================== */
function money(n) {
  return Number(n).toLocaleString("en-US");
}
function genId() {
  const d = new Date();
  const stamp = d.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `OW-${stamp}-${rand}`;
}
function findProduct(id) {
  return PRODUCTS.find(p => p.id === id);
}
function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 2600);
}


/* =========================================================
   CUSTOMER PAGE LOGIC  (index.html)
   ========================================================= */
function initStorefront() {
  const grid = document.getElementById("productGrid");
  if (!grid) return; // not on the storefront page

  /* ---- year ---- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- navbar scroll + burger ---- */
  const nav = document.getElementById("nav");
  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 30);
  });
  const burger = document.getElementById("navBurger");
  const links = document.getElementById("navLinks");
  burger.addEventListener("click", () => {
    burger.classList.toggle("open");
    links.classList.toggle("open");
  });
  links.querySelectorAll("a").forEach(a =>
    a.addEventListener("click", () => {
      burger.classList.remove("open");
      links.classList.remove("open");
    })
  );

  /* ---- language switcher ---- */
  initLangSwitcher();

  /* ---- render products + apply translations ---- */
  renderProducts();
  applyTranslations();

  initCheckoutModal();
}

// Renders the product grid using the active language
function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  grid.innerHTML = PRODUCTS.map(p => `
    <article class="card">
      <div class="card__media">
        <span class="card__tag">${t("prod." + p.id + ".tag")}</span>
        <span class="card__size">${p.size}</span>
        <img class="card__img" src="${encodeURI(p.img)}" alt="${p.name}"
             onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'card__emoji',textContent:'${p.emoji}'}))" />
      </div>
      <div class="card__body">
        <h3 class="card__name">${p.name}</h3>
        <p class="card__desc">${t("prod." + p.id + ".desc")}</p>
        <div class="card__foot">
          <div class="card__price">${money(p.price)} <small>${CURRENCY}</small></div>
          <button class="btn btn--primary btn--sm" data-order="${p.id}">${t("btn.order")}</button>
        </div>
      </div>
    </article>
  `).join("");

  grid.querySelectorAll("[data-order]").forEach(btn =>
    btn.addEventListener("click", () => openCheckout(btn.dataset.order))
  );
}

// Wires the 🌐 language dropdown in the navbar
function initLangSwitcher() {
  const wrap = document.getElementById("langSwitch");
  if (!wrap) return;
  const btn = document.getElementById("langBtn");
  const menu = document.getElementById("langMenu");

  btn.addEventListener("click", e => {
    e.stopPropagation();
    const open = wrap.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });

  menu.querySelectorAll("[data-lang]").forEach(item =>
    item.addEventListener("click", () => {
      setLang(item.dataset.lang);
      wrap.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    })
  );

  // close when clicking outside
  document.addEventListener("click", () => {
    wrap.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
  });
}

/* ---- Checkout modal state ---- */
let currentProduct = null;

function openCheckout(productId) {
  currentProduct = findProduct(productId);
  if (!currentProduct) return;

  const modal = document.getElementById("checkoutModal");

  // reset to step 1
  showStep("stepDetails");
  document.getElementById("custQty").value = 1;
  document.getElementById("formError").textContent = "";
  modal.querySelector('input[name="payment"][value="qr"]').checked = true;

  renderSummary();
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCheckout() {
  const modal = document.getElementById("checkoutModal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function showStep(id) {
  ["stepDetails", "stepQR", "stepReceipt"].forEach(s =>
    document.getElementById(s).classList.toggle("is-hidden", s !== id)
  );
}

function currentQty() {
  return Math.max(1, parseInt(document.getElementById("custQty").value, 10) || 1);
}

function renderSummary() {
  const qty = currentQty();
  const total = currentProduct.price * qty;
  document.getElementById("orderSummary").innerHTML = `
    <img class="order-summary__img" src="${encodeURI(currentProduct.img)}" alt="${currentProduct.name}"
         onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'order-summary__emoji',textContent:'${currentProduct.emoji}'}))" />
    <div style="flex:1">
      <div class="order-summary__name">${currentProduct.name}</div>
      <div class="cell-muted">${money(currentProduct.price)} ${CURRENCY} × ${qty}</div>
    </div>
    <div class="order-summary__price">${money(total)} ${CURRENCY}</div>
  `;
}

function initCheckoutModal() {
  const modal = document.getElementById("checkoutModal");

  // close handlers
  modal.querySelectorAll("[data-close]").forEach(el =>
    el.addEventListener("click", closeCheckout)
  );
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeCheckout();
  });

  // quantity steppers
  const qtyInput = document.getElementById("custQty");
  document.getElementById("qtyMinus").addEventListener("click", () => {
    qtyInput.value = Math.max(1, currentQty() - 1);
    renderSummary();
  });
  document.getElementById("qtyPlus").addEventListener("click", () => {
    qtyInput.value = Math.min(99, currentQty() + 1);
    renderSummary();
  });
  qtyInput.addEventListener("input", renderSummary);

  // Continue → branch on payment method
  document.getElementById("continueBtn").addEventListener("click", handleContinue);

  // QR step
  document.getElementById("qrBack").addEventListener("click", () => showStep("stepDetails"));
  document.getElementById("confirmPaymentBtn").addEventListener("click", () =>
    finalizeOrder(STATUS.PAID)
  );

  // Receipt step
  document.getElementById("printReceiptBtn").addEventListener("click", () => window.print());
  document.getElementById("doneBtn").addEventListener("click", closeCheckout);
}

function getFormData() {
  return {
    name:    document.getElementById("custName").value.trim(),
    phone:   document.getElementById("custPhone").value.trim(),
    address: document.getElementById("custAddress").value.trim(),
    qty:     currentQty(),
    method:  document.querySelector('input[name="payment"]:checked').value
  };
}

function handleContinue() {
  const data = getFormData();
  const err = document.getElementById("formError");

  if (!data.name || !data.phone || !data.address) {
    err.textContent = t("err.fields");
    return;
  }
  err.textContent = "";

  if (data.method === "qr") {
    // SYSTEM 1: Online / QR Code
    const total = currentProduct.price * data.qty;
    document.getElementById("qrAmount").textContent = money(total);
    // Mock QR placeholder via public QR generator (swap for your bank's QR later)
    const payload = encodeURIComponent(
      `ONEWATER|${currentProduct.name}|qty=${data.qty}|amount=${total}${CURRENCY}`
    );
    document.getElementById("qrImage").src =
      `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${payload}`;
    showStep("stepQR");
  } else {
    // SYSTEM 2: Offline / Cash on Delivery → save immediately as Unpaid
    finalizeOrder(STATUS.UNPAID);
  }
}

function finalizeOrder(status) {
  const data = getFormData();
  const total = currentProduct.price * data.qty;

  const order = {
    id: genId(),
    createdAt: new Date().toISOString(),
    customer: { name: data.name, phone: data.phone, address: data.address },
    productId: currentProduct.id,
    productName: currentProduct.name,
    unitPrice: currentProduct.price,
    qty: data.qty,
    total: total,
    methodKey: data.method, // "qr" | "cash" (stable, language-independent)
    method: data.method === "qr" ? "QR Code (Online)" : "Cash on Delivery",
    status: status // strictly "Paid" or "Unpaid"
  };

  saveOrder(order);
  renderReceipt(order);
  showStep("stepReceipt");
  showToast(status === STATUS.PAID ? t("toast.paid") : t("toast.unpaid"));
}

function renderReceipt(o) {
  const badgeClass = o.status === STATUS.PAID ? "badge--paid" : "badge--unpaid";
  const date = new Date(o.createdAt).toLocaleString();
  const methodLabel = o.methodKey ? t("method." + o.methodKey) : o.method;
  document.getElementById("receipt").innerHTML = `
    <div class="receipt__head">
      <div class="receipt__logo">Losa <span>ONE Water</span></div>
      <div class="receipt__id">${o.id}</div>
    </div>
    <div class="receipt__row"><span>${t("rc.date")}</span><span>${date}</span></div>
    <div class="receipt__row"><span>${t("rc.customer")}</span><span>${o.customer.name}</span></div>
    <div class="receipt__row"><span>${t("rc.phone")}</span><span>${o.customer.phone}</span></div>
    <div class="receipt__row"><span>${t("rc.address")}</span><span>${o.customer.address}</span></div>
    <div class="receipt__row"><span>${t("rc.item")}</span><span>${o.productName} × ${o.qty}</span></div>
    <div class="receipt__row"><span>${t("rc.payment")}</span><span>${methodLabel}</span></div>
    <div class="receipt__row"><span>${t("rc.status")}</span>
      <span><span class="badge ${badgeClass}">${o.status} · ${STATUS_LAO[o.status]}</span></span>
    </div>
    <div class="receipt__total"><span>${t("rc.total")}</span><span>${money(o.total)} ${CURRENCY}</span></div>
  `;
}


/* =========================================================
   ADMIN DASHBOARD LOGIC  (admin.html)
   ========================================================= */
function initAdmin() {
  const paidTable = document.getElementById("paidTableBody");
  if (!paidTable) return; // not on the admin page

  initLangSwitcher();   // same 🌐 menu as the storefront, shared language
  applyTranslations();
  renderAdmin();

  const refreshBtn = document.getElementById("refreshBtn");
  if (refreshBtn) refreshBtn.addEventListener("click", () => { renderAdmin(); showToast(t("admin.refreshed")); });

  const clearBtn = document.getElementById("clearBtn");
  if (clearBtn) clearBtn.addEventListener("click", () => {
    if (confirm(t("admin.confirmClear"))) {
      persistAll([]);
      renderAdmin();
      showToast(t("admin.cleared"));
    }
  });

  // Refresh automatically if another tab places an order
  window.addEventListener("storage", e => {
    if (e.key === STORAGE_KEY) renderAdmin();
  });
}

function renderAdmin() {
  const orders = getOrders();
  const paid   = orders.filter(o => o.status === STATUS.PAID);
  const unpaid = orders.filter(o => o.status === STATUS.UNPAID);

  // Stats
  const revenue = paid.reduce((s, o) => s + o.total, 0);
  const pending = unpaid.reduce((s, o) => s + o.total, 0);
  setText("statTotal", orders.length);
  setText("statPaid", paid.length);
  setText("statUnpaid", unpaid.length);
  setText("statRevenue", money(revenue) + " " + CURRENCY);
  setText("statPending", money(pending) + " " + CURRENCY);

  setText("paidCount", paid.length);
  setText("unpaidCount", unpaid.length);

  renderRows("paidTableBody", paid, "paid");
  renderRows("unpaidTableBody", unpaid, "unpaid");
}

function renderRows(tbodyId, list, type) {
  const tbody = document.getElementById(tbodyId);
  const cols = type === "paid" ? 7 : 7;

  if (!list.length) {
    tbody.innerHTML = `
      <tr><td colspan="${cols}">
        <div class="empty">
          <div class="empty__icon">${type === "paid" ? "💸" : "🕓"}</div>
          <p>${type === "paid" ? t("admin.emptyPaid") : t("admin.emptyUnpaid")}</p>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(o => {
    const date = new Date(o.createdAt).toLocaleString();
    const badge = type === "paid"
      ? `<span class="badge badge--paid">Paid · ${STATUS_LAO.Paid}</span>`
      : `<span class="badge badge--unpaid">Unpaid · ${STATUS_LAO.Unpaid}</span>`;
    const methodLabel = o.methodKey ? t("method." + o.methodKey) : o.method;

    // Unpaid rows get a "Mark Paid" action; both get delete
    const markPaid = type === "unpaid"
      ? `<button class="icon-btn icon-btn--pay" data-pay="${o.id}">${t("admin.markPaid")}</button>`
      : "";

    return `
      <tr>
        <td>
          <div class="cell-strong">${o.id}</div>
          <div class="cell-muted">${date}</div>
        </td>
        <td>
          <div class="cell-strong">${o.customer.name}</div>
          <div class="cell-muted">${o.customer.phone}</div>
          <div class="cell-muted">${o.customer.address}</div>
        </td>
        <td>${o.productName} <span class="cell-muted">× ${o.qty}</span></td>
        <td class="cell-muted">${methodLabel}</td>
        <td class="cell-amount">${money(o.total)} ${CURRENCY}</td>
        <td>${badge}</td>
        <td>
          <div class="table-actions">
            ${markPaid}
            <button class="icon-btn icon-btn--del" data-del="${o.id}">${t("admin.delete")}</button>
          </div>
        </td>
      </tr>`;
  }).join("");

  // wire actions
  tbody.querySelectorAll("[data-pay]").forEach(btn =>
    btn.addEventListener("click", () => {
      updateOrder(btn.dataset.pay, { status: STATUS.PAID });
      renderAdmin();
      showToast(t("admin.markedPaid"));
    })
  );
  tbody.querySelectorAll("[data-del]").forEach(btn =>
    btn.addEventListener("click", () => {
      if (confirm(t("admin.confirmDel"))) {
        deleteOrder(btn.dataset.del);
        renderAdmin();
        showToast(t("admin.deleted"));
      }
    })
  );
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}


/* ===================== BOOTSTRAP ===================== */
document.addEventListener("DOMContentLoaded", () => {
  initStorefront(); // runs only if storefront elements exist
  initAdmin();      // runs only if admin elements exist
});
