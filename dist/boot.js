import Phaser from 'phaser';
import {createClient} from '@supabase/supabase-js';
import launch from 'virtual:al-jar';
const url=import.meta.env.VITE_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if(url && key)window.rawiyaCloud=createClient(url,key);
launch(Phaser);
