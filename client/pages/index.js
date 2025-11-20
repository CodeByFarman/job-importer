import Link from 'next/link';
export default function Home(){
  return (
    <div style={{padding:20}}>
      <h1>Job Importer Admin</h1>
      <p><Link href='/import-history'>View Import History</Link></p>
    </div>
  );
}
