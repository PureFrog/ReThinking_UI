'use client';
// ReThink Garden: the whole app is the 3D garden.
import {useEffect,useState} from 'react';
import GardenApp from './garden/GardenApp';
import './garden/rethink.css';
import './garden/me.css';
import './garden/welcome.css';
import './garden/glass.css';
import './garden/jigi.css';
import './garden/build.css';
import './garden/house.css';
import './garden/study.css';
import './garden/arcade.css';
import './garden/clean.css';
import './garden/skin.css';
export default function Page(){
  const [mounted,setMounted]=useState(false);
  useEffect(()=>setMounted(true),[]);
  return mounted?<GardenApp/>:<div style={{position:'fixed',inset:0,background:'#bfe8f4'}}/>;
}
