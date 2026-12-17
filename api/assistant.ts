import type {IncomingMessage,ServerResponse} from 'node:http'
export default function handler(req:IncomingMessage,res:ServerResponse,env?:Record<string,string>){res.end('{}')}
