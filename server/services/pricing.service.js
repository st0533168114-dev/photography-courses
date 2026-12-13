// מקור יחיד למחיר הנוכחי של קורס: משמש גם את העגלה וגם את ההזמנה, כדי שהמחיר המוצג והנגבה יהיו זהים
export const isSaleActive = ({ discountPercent, saleEndsAt }) =>
  Boolean(discountPercent) && Boolean(saleEndsAt) && new Date(saleEndsAt) > new Date();

export const getCurrentPrice = (course) =>
  isSaleActive(course)
    ? Math.round((course.price * (100 - course.discountPercent)) / 100)
    : course.price;
