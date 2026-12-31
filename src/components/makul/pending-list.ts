/** Yemek kutusuna yazılan ürün listesi, "Listeni ekle" sayfasına bu yolla geçer. Yalnızca bellekte durur */
let text = '';
export const handOver = (list: string) => {
  text = list;
};
export const takeOver = () => {
  const list = text;
  text = '';
  return list;
};
