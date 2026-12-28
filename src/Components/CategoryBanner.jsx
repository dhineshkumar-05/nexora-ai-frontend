import React from "react";
import "./CategoryBanner.css";

// Animated image banner behind a page's title and search bar
const CategoryBanner = ({ image, children }) => (
  <section className="category-hero">
    <img className="category-hero-bg" src={image} alt="" />
    {children}
  </section>
);

export default CategoryBanner;