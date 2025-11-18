export type AsyncEffect = () => Promise<void>
export class SideEffectQueue { 
    private effects: {label:string , fn:AsyncEffect}[] = []
     add(label:string , fn:AsyncEffect){
        this.effects.push({label , fn})
    } 
    async runAll() {
      if (this.effects.length === 0 ) return
      const results = await Promise.allSettled(this.effects.map(e => e.fn()));
       results.forEach((r , i) => {
         const {label} = this.effects[i];
         if(r.status === 'rejected') {
            console.error('Side effect failled')
         }else {
            console.log('side effect Ok')
         }
       })
       this.effects = []
    }
}