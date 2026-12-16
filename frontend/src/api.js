import axios from "axios";

export const api = axios.create({ baseURL: "/api/v1/", timeout: 10000 });
export const productsUrl = "products/index.php";
export const reviewsUrl = "reviews/index.php";
export const newsUrl = "news/index.php";
export const sessionUrl = "session/index.php";

export function getErrorMessage(error, fallback) {
  const message = error.response?.data?.message;
  return typeof message === "string" ? message : fallback;
}
