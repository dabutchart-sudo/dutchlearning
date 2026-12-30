import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL='https://dntitlrtvkgisxwqjxch.supabase.co';
const SUPABASE_KEY='sb_publishable_0QmYB4lwmjfJLkY3pH5dCQ_EVKC47Lb';

export const supabase=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});

export async function readFlashcardExampleTrial(signal){
 const {data,error}=await supabase.rpc('zin_flashcard_example_trial_snapshot').abortSignal(signal);
 if(error)throw error;
 return data;
}
