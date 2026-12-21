declare const __TAURI__: {core:{Channel:new()=>{onmessage:(text:string)=>void},invoke<T>(cmd:string,args?:Record<string,unknown>):Promise<T>}}
const {invoke}=__TAURI__.core
const log=document.querySelector("article")!
const label=document.querySelector("p")!
label.textContent=await invoke<string>("status")
log.textContent="오프라인 모델을 시작하는 중…"
export {}
const form=document.querySelector("form")!
const input=document.querySelector("input")!
const [send,cancel,reset]=form.querySelectorAll("button")
const history: [string, string][] = []
const transcript = () => history.map(([question, answer]) => `나 · ${question}\n비서 · ${answer}`).join("\n\n")
form.onreset=()=>{history.length=0; log.textContent="새 대화"}
cancel.onclick=()=>void invoke("cancel")
form.onsubmit=async event=>{
 event.preventDefault()
 const question=input.value.trim()
 if(!question||send.disabled)return
 send.disabled=reset.disabled=input.disabled=true
 cancel.disabled=false
 const events=new __TAURI__.core.Channel()
 const heading=label.textContent
 label.textContent="응답 대기 중…"
 log.textContent=transcript()+"\n나 · "+question+"\n비서 · "
 events.onmessage=text=>{log.textContent+=text;log.scrollTop=log.scrollHeight}
 try{
 const answer=await invoke<string>("ask",{events,prompt:question,history,preference:savedMemory})
 history.push([question, answer])
 log.textContent=transcript()
 while(history.length>2)history.shift()
 input.value=""
 }catch(error){log.textContent+="\n"+String(error)}
 finally{label.textContent=heading;cancel.disabled=true;send.disabled=reset.disabled=input.disabled=false;input.focus();log.scrollTop=log.scrollHeight}
}

const memoryKey = "personal-agent.preferences.v1"
const memoryForm = document.querySelector<HTMLFormElement>("#memory-form")!
const memoryInput = document.querySelector<HTMLTextAreaElement>("#memory")!
const memoryStatus = document.querySelector("#memory-status")!
const forget = document.querySelector<HTMLButtonElement>("#forget")!
let savedMemory = ""

try {
  savedMemory = localStorage.getItem(memoryKey) ?? ""
  memoryInput.value = savedMemory
} catch {
  memoryStatus.textContent = "이 앱의 저장소를 읽을 수 없습니다."
}

memoryForm.onsubmit = event => {
  event.preventDefault()
  const preference = memoryInput.value.trim()
  try {
    localStorage.setItem(memoryKey, preference)
    savedMemory = preference
    memoryStatus.textContent = "저장했습니다. 다음 답변부터 반영합니다."
  } catch {
    memoryStatus.textContent = "저장하지 못했습니다."
  }
}

forget.onclick = () => {
  try {
    localStorage.removeItem(memoryKey)
    savedMemory = ""
    memoryInput.value = ""
    memoryStatus.textContent = "저장된 기억을 지웠습니다."
  } catch {
    memoryStatus.textContent = "저장된 기억을 지우지 못했습니다."
  }
}

const taskForm = document.querySelector<HTMLFormElement>("#task-form")!
const taskGoal = document.querySelector<HTMLInputElement>("#task-goal")!
const taskFile = document.querySelector<HTMLInputElement>("#task-file")!
const taskResult = document.querySelector("#task-result")!
const taskStart = taskForm.querySelector<HTMLButtonElement>("button[type=submit]")!
const taskStop = document.querySelector<HTMLButtonElement>("#task-stop")!

taskStop.onclick = () => void invoke("cancel")
taskForm.onsubmit = async event => {
  event.preventDefault()
  const file = taskFile.files?.[0]
  if (!file || taskStart.disabled || send.disabled) return
  if (file.size > 8000) {
    taskResult.textContent = "파일은 8,000바이트 이하여야 합니다."
    return
  }
  taskStart.disabled = send.disabled = true
  taskResult.textContent = "파일 읽는 중…"
  try {
    const document = new TextDecoder("utf-8", {fatal: true}).decode(await file.arrayBuffer())
    const events = new __TAURI__.core.Channel()
    events.onmessage = text => { taskResult.textContent = text }
    taskStop.disabled = false
    taskResult.textContent = await invoke<string>("run_text_task", {
      goal: taskGoal.value.trim(), document, events,
    })
  } catch (error) {
    taskResult.textContent += "\n" + String(error)
  } finally {
    taskStop.disabled = true
    taskStart.disabled = send.disabled = false
  }
}

send.disabled = taskStart.disabled = true
try {
  await invoke("prepare_model")
  log.textContent = "Qwen3 · 이 Mac에서 실행"
  send.disabled = taskStart.disabled = false
} catch (error) {
  log.textContent = String(error)
}
