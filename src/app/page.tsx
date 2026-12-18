import Link from "next/link";
import { HalvingDiagram } from "@/components/HalvingDiagram";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <div className={styles.home}>
      <div>
        <h1>Dari 55.500 map rekam medis, cukup 16 kali buka.</h1>
        <p className="lead">
          Selama map pasien urut, petugas cukup mengambil map di tengah lalu membuang separuh rak
          yang pasti salah. Situs ini membandingkan versi iteratif dan rekursif dari cara itu.
        </p>
        <Link href="/cara-kerja" className="primary">
          Lihat cara kerjanya
        </Link>
      </div>
      <HalvingDiagram n={55500} />
    </div>
  );
}
