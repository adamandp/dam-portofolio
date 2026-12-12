import { ImageResponse } from "next/og";
export const size={width:1200,height:630};
export const contentType="image/png";
export default function OpenGraphImage(){
 return new ImageResponse(<div style={{display:"flex",width:"100%",height:"100%",flexDirection:"column",justifyContent:"center",background:"#101010",color:"#fff",padding:84,fontFamily:"sans-serif",border:"18px solid #ff90e8"}}><div style={{fontSize:30,color:"#ff90e8",letterSpacing:5}}>ADAMANDP.COM</div><div style={{fontSize:82,fontWeight:800,lineHeight:1.1,marginTop:28}}>Adam Ananda Putra</div><div style={{fontSize:43,marginTop:24}}>Fullstack Developer</div><div style={{fontSize:25,color:"#ccc",marginTop:26}}>Web applications · APIs · AI-powered projects</div></div>,size);
}
