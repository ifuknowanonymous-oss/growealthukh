import { getImagePrefix } from "@/utils/utils";
import Image from "next/image";
import Link from "next/link";

const Logo: React.FC = () => {
  return (
    <Link href="/">
      <Image
        src={`${getImagePrefix()}images/logo/logo.svg`}
        alt="logo"
        width={270}
        height={85}
      />
    </Link>
  );
};

export default Logo;
