import Image from "next/image";
import type { ComponentProps } from "react";
import icon_light from "@/public/icons/google/icon-light.svg";
import icon_dark from "@/public/icons/google/icon-dark.svg";
import sign_in_light from "@/public/icons/google/sign-in-light.svg";
import sign_in_dark from "@/public/icons/google/sign-in-dark.svg";

const images = {
  icon: { light: icon_light, dark: icon_dark },
  full: { light: sign_in_light, dark: sign_in_dark },
};

const styles = {
  button: "inline-flex shrink-0 rounded-google-button transition-[filter] hover:brightness-95 dark:hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60",
  icon: "size-nav-button",
  full: "h-google-button",
  light: "h-full w-auto dark:hidden",
  dark: "hidden h-full w-auto dark:block",
};

type GoogleButtonProps = Omit<ComponentProps<"button">, "type" | "children" | "className"> & {
  variant: keyof typeof images;
  label: string;
};

export default function GoogleButton({ variant, label, ...props }: GoogleButtonProps) {
  const { light, dark } = images[variant];

  return (
    <button type="button" aria-label={label} title={label} className={`${styles.button} ${styles[variant]}`} {...props}>
      <Image src={light} alt="" unoptimized className={styles.light} />
      <Image src={dark} alt="" unoptimized className={styles.dark} />
    </button>
  );
}
