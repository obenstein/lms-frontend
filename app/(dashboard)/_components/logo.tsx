import Image from "next/image";
import Link from "next/link";

// The logo file is a wide 980x255 wordmark, so it is sized by width to fill
// the 256px sidebar. quality=100 keeps the small lettering sharp.
export const Logo = () => {
  return (
    <div className="flex w-full flex-col items-center px-4">
      <Link href="/" aria-label="Roboautomators home" className="block w-full rounded-xl p-1 transition-transform hover:scale-[1.02]">
        <Image
          src="/logo1.png"
          alt="Roboautomators"
          width={980}
          height={255}
          quality={100}
          priority
          sizes="224px"
          className="h-auto w-full"
        />
      </Link>

      <div className="mt-4 w-full h-[1.5px] bg-gradient-to-r from-transparent via-sky-300 to-transparent rounded-full" />
    </div>
  );
};
