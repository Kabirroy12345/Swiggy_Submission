import React from "react";

export function LocationPinIcon({ className = "w-5 h-6" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 18 23"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.115 21.8122C12.4772 19.4062 17.7886 13.4751 17.7886 8.78883C17.7886 3.79647 13.9976 0 9.00526 0C4.0129 0 0.210938 3.79647 0.210938 8.78883C0.210938 13.4755 5.52998 19.4073 7.89476 21.8129C8.51149 22.4403 9.49871 22.44 10.115 21.8122ZM8.99988 12.7888C11.4269 12.7888 13.3943 10.8214 13.3943 8.39441C13.3943 5.96745 11.4269 4 8.99988 4C6.57292 4 4.60547 5.96745 4.60547 8.39441C4.60547 10.8214 6.57292 12.7888 8.99988 12.7888Z"
        fill="#FF5200"
      />
    </svg>
  );
}

export function ChevronDownIcon({
  className = "w-5 h-5",
  color = "rgba(2, 6, 12, 0.92)",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 20 21" fill="none" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M1.372 6.15a1.1 1.1 0 0 0-.117 1.552l7.184 8.355.03.035c.149.173.327.381.504.536.212.186.564.427 1.058.427s.847-.24 1.059-.427c.177-.155.355-.363.504-.536l.03-.035 7.12-8.282a1.1 1.1 0 0 0-1.668-1.434l-7.045 8.194-7.108-8.267a1.1 1.1 0 0 0-1.55-.117"
        fill={color}
      />
    </svg>
  );
}

export function OrangeChevronDownIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 17" fill="none" className={className} aria-hidden="true">
      <path
        d="M1.352 5.292a1 1 0 0 0-.106 1.41l5.261 6.12.029.033c.15.175.324.377.495.527.204.179.533.402.993.402s.789-.223.992-.402a5.4 5.4 0 0 0 .495-.527l.03-.034 5.213-6.064a1 1 0 1 0-1.517-1.303l-5.213 6.064-5.262-6.12a1 1 0 0 0-1.41-.106"
        fill="#FF5200"
      />
    </svg>
  );
}

export function SearchIcon({
  className = "w-5 h-5",
  color = "rgba(2, 6, 12, 0.6)",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M18.069 16.655l-4.294-4.294A7.018 7.018 0 0 0 15 8.5a7 7 0 1 0-7 7 7.018 7.018 0 0 0 3.861-1.225l4.294 4.294a1 1 0 0 0 1.414-1.414v.5zM3.5 8.5a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0z"
        fill={color}
      />
    </svg>
  );
}

export function CarouselArrowIcon({
  direction = "right",
  className = "w-4 h-4",
}: {
  direction?: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 21 21"
      fill="none"
      className={`${className} ${direction === "left" ? "rotate-180" : ""}`}
      aria-hidden="true"
    >
      <path
        d="M12.634 3.45a1 1 0 0 0-1.365 1.462l4.827 4.506c.238.221.44.41.614.577H2.996a1 1 0 0 0 0 2h13.777c-.186.18-.41.39-.677.64l-4.769 4.45a1 1 0 0 0 1.365 1.462l4.817-4.495c.546-.51 1.03-.96 1.367-1.376.365-.449.664-.979.664-1.65 0-.672-.299-1.201-.664-1.65-.338-.415-.821-.866-1.367-1.376z"
        fill="currentColor"
      />
    </svg>
  );
}

export function TopRightArrowIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarRatingIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <circle cx="8" cy="8" r="7.2" fill="#1BA672" />
      <path
        d="M8.065 10.292a.13.13 0 0 0-.13 0L5.853 11.517c-.305.18-.676-.096-.591-.44l.558-2.257a.15.15 0 0 0-.042-.13L3.964 7.192c-.277-.23-.135-.68.224-.707l2.4-.185a.14.14 0 0 0 .108-.078l.937-2.171c.139-.322.595-.322.734 0l.937 2.171c.019.044.06.074.108.078l2.4.185c.359.028.501.478.224.707L10.222 8.69a.15.15 0 0 0-.043.13l.559 2.257c.085.344-.286.62-.591.44l-2.082-1.225z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function SwiggyMarkOrange({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 49" fill="none" className={className} aria-hidden="true">
      <path
        fill="#FE5005"
        d="M0 24.633C0 14.26 0 9.076 2.798 5.538a12.87 12.87 0 0 1 2.108-2.107C8.438.633 13.627.633 24 .633c10.373 0 15.557 0 19.094 2.798a12.87 12.87 0 0 1 2.108 2.107C48 9.071 48 14.26 48 24.633s0 15.557-2.798 19.094a12.87 12.87 0 0 1-2.108 2.107c-3.532 2.799-8.721 2.799-19.094 2.799-10.373 0-15.557 0-19.094-2.799a12.87 12.87 0 0 1-2.108-2.107C0 40.194 0 35.006 0 24.633Z"
      />
      <path
        fill="#FFFFFF"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M25.815 19.66v-4.973a.588.588 0 0 0-.586-.585.588.588 0 0 0-.585.585v5.842c0 .331.269.595.595.595h.571c8.3 0 9.163.432 8.645 2.184-.024.086-.053.168-.082.26l-.014.052c-2.18 6.571-8.074 14.794-9.816 17.146a.611.611 0 0 1-.984 0c-1.051-1.421-3.624-4.992-5.971-9.044-.159-.37-.236-1.233 2.37-1.233h3.188c.178 0 .322.144.322.321v2.573c0 .307.225.59.532.615a.584.584 0 0 0 .466-.173.561.561 0 0 0 .173-.413v-3.49a.608.608 0 0 0-.605-.604h-6.441c-1.124 0-1.805-.96-2.252-1.834-1.401-2.938-2.404-5.837-2.404-8.122 0-5.85 4.665-11.116 11.107-11.116 5.736 0 10.08 4.17 10.963 9.216.005.043.038.235.043.273.23 2.477-6.23 2.194-8.947 2.208a.286.286 0 0 1-.288-.288v.005Z"
      />
    </svg>
  );
}

export function FoodTypeIcon({
  veg,
  className = "h-4 w-4",
}: {
  veg: boolean;
  className?: string;
}) {
  if (veg) {
    return (
      <svg viewBox="0 0 16 16" fill="none" className={className} aria-label="Vegetarian">
        <rect x="1" y="1" width="14" height="14" rx="3" stroke="#0F8A65" strokeWidth="1.5" />
        <circle cx="8" cy="8" r="3.5" fill="#0F8A65" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-label="Non-Vegetarian">
      <rect x="1" y="1" width="14" height="14" rx="3" stroke="#E43B4F" strokeWidth="1.5" />
      <path d="M8 4.2L11.6 10.8H4.4L8 4.2Z" fill="#E43B4F" />
    </svg>
  );
}
