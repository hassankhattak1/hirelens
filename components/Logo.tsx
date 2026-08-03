import Image from "next/image";

interface LogoProps {
  size?: number;
  className?: string;
}

export default function Logo({ size = 32, className = "" }: LogoProps) {
  return (
    <Image
      src="/logo.png"
      alt="HireLens Logo"
      width={1329}
      height={366}
      className={`w-auto object-contain ${className}`}
      style={{ height: `${size}px` }}
      priority
    />
  );
}
