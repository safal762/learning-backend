class apiError extends Error{
    constructor(
        stateCode,
        message,
        errors=[],
        stack=""
    ){
        super(message)  // calls the Error class and sends the message into the builtin Error class 
        this.stateCode=stateCode // this assign the statecode : 505 400 etc
        this.errors=errors// this sends additional errors
        this.success=false
        this.data=null // sets the data into null 
         
        if(stack){
            this.stack=stack // tells where did the error occured 
        }else{
            Error.captureStackTrace(this,this.constructor) // if stack is not created it creates own stack  
        }
    }
}

export {apiError}