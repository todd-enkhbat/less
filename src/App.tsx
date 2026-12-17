import {useState} from 'react'
import {demo,dayKey} from './model'
import Home from './Home'
import {Header} from './ui'
export default function App(){
 const [date,setDate]=useState(dayKey())
 const [data]=useState(demo)
 return <><Header route="home" mode name={data.name}/><main className="shell"><Home data={data} date={date} setDate={setDate} demoMode ai={false} receipt={()=>{}} save={()=>{}} notify={()=>{}}/></main></>
}
