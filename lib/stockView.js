// للواجهة: المنتج نفد إذا كانت كميته متتبعة ووصلت إلى 0
export const isOut = (p) => p?.stock !== null && p?.stock !== undefined && Number(p.stock) <= 0;
