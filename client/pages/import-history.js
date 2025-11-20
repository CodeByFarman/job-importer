import useSWR from 'swr';
import axios from 'axios';
import {useState} from 'react';

const fetcher = (url)=>axios.get(url).then(r=>r.data);

export default function ImportHistory(){
  const [page,setPage]=useState(1);
  const {data,error}=useSWR('/api/proxy/import-logs?page='+page+'&limit=20',fetcher);

  if(error) return <div>Error: {error.message}</div>;
  if(!data) return <div>Loading...</div>;

  return (
    <div style={{padding:20}}>
      <h2>Import History</h2>
      <table border="1" cellPadding="6" style={{borderCollapse:'collapse',width:'100%'}}>
        <thead>
          <tr>
            <th>fileName</th><th>runAt</th><th>Total</th><th>New</th><th>Updated</th><th>Failed</th><th>Duration(s)</th>
          </tr>
        </thead>
        <tbody>
          {data.data.map(log=>(
            <tr key={log._id}>
              <td style={{maxWidth:300,overflow:'hidden',textOverflow:'ellipsis'}} title={log.sourceUrl}>{log.sourceUrl}</td>
              <td>{new Date(log.runAt).toLocaleString()}</td>
              <td>{log.totalFetched}</td>
              <td>{log.newJobs}</td>
              <td>{log.updatedJobs}</td>
              <td>{log.failedJobs?.count||0}</td>
              <td>{((log.durationMs||0)/1000).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{marginTop:12}}>
        <button onClick={()=>setPage(p=>Math.max(1,p-1))}>Prev</button>
        <span style={{margin:'0 8px'}}>Page {page}</span>
        <button onClick={()=>setPage(p=>p+1)}>Next</button>
      </div>
    </div>
  )
}
