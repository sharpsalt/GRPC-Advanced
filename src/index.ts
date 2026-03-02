//Both grpc and grpc/proto-loader is official library
import path = require('path');
import grpc = require('@grpc/grpc-js');
//Just like we have used express in past to create server here we are using @grpc/grpc-js to create the server
import type {GrpcObject,ServiceClientConstructor} from '@grpc/grpc-js';
import protoloader = require('@grpc/proto-loader');

const packageDefinition=protoloader.loadSync(path.join(__dirname,'./a.proto'));
//first we will load the file synchronously whic means thread will be stuck here before your application starts 
//it'll read the file and PackageDefintion will parse it 
const personProto=grpc.loadPackageDefinition(packageDefinition);
//Probably we will load 

//Ignore this in-memory objects as we were not using database as of now 
const PERSONS=[
    {
        name:"srijan",
        age:45
    },
    {
        name:"raman",
        age:45,
    },
];

//@ts-ignore 
//it iwll have 2 parameteres call and callbacks 
/**
 * where our call->has all the details of functions call
 * and callback->which is something which you call in return
 * 
 * aasan sabdo me hum isse normal js/ts me interpret krte waise bhi kr skte hai like res,req
 */
function addPerson(call: any, callback: any){
    console.log(call);
    let person={
        name:call.request.name,
        age:call.request.age
    }
    PERSONS.push(person);
    callback(null,person);
    //yaha callbaxk me phir wahi 2 cheez pass krnege 
    /**
     * If there was anyerror then throw or basically ayah pe Error Object pass krdo 
     * and the final one which i have created s passed in second one 
     */
}


function getPersonByName(call:any,callback:any){
    const name=call.request.name;
    const person=PERSONS.find(x=>x.name===name);
    callback(null,person);
}

/**
 * NOTICE-> You didn't have to write any compression or decompression logic , like you gets the benefits of protobufs under thehood 
 * it automtaiicaly does it (grpc)
 */


//const app=express();
const server=new grpc.Server();

// app.use("/person",routeHandler)
server.addService((personProto.AddressBookService as ServiceClientConstructor).service, {addPerson:addPerson, getPersonByName:getPersonByName});

//localhost:50051
server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(),()=>{
    console.log("Server is started");
    server.start();
});


//We can actually do autogeneration of code in typescripts 
/**
 * ./node_modules/.bin/proto-loader-gen-types \
  --longs=String \
  --enums=String \
  --defaults \
  --oneofs \
  --grpcLib=@grpc/grpc-js \
  --outDir=src/proto \
  proto/your_file.proto

  Run this in your terminal and it will autogenerate code from your Protocl Buffers like on the other hand you have your interface kinf of structure in yourfile.proto
  so that .proto file basic implementation would be created by runnign that ocde in terminala nd that is actually helpful 


  and like i have done it seperately but we can use handlers to club them together so keep in mind about it always
 */





