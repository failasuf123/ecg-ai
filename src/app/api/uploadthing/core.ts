// app/api/uploadthing/core.ts
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

const f = createUploadthing();

const auth = (req: Request) => { 
  console.log("Auth request from:", req.headers.get("origin"));
  return { id: "fakeId" }; 
};

export const ourFileRouter = {
  imageUploader: f({
    image: {
      maxFileSize: "8MB",
      maxFileCount: 1,
    },
  })

    .middleware(async ({ req }) => {
 
      const user = await auth(req);

      if (!user) throw new UploadThingError("Unauthorized");

      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata}) => {
  
      return { uploadedBy: metadata.userId };
    }),

    pdfUploader: f({ 
      pdf: { 
        maxFileSize: "8MB", 
        maxFileCount: 1 
      } 
    })
      .middleware(async ({ req }) => {
        const user = await auth(req);
        if (!user) throw new UploadThingError("Unauthorized");
        return { userId: user.id };
      })
      .onUploadComplete(async ({ metadata }) => {
  
        return { uploadedBy: metadata.userId };
      }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
