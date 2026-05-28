FROM hub.zimafarda.ir:5000/base/node/node:custom-alpine
RUN adduser -S express -u 1001
RUN addgroup -S nodejs -g 1001
WORKDIR /app
RUN chown -R express:nodejs /app
COPY --chown=express:nodejs . .
USER express
CMD ["npm", "start"]
EXPOSE 4040


#FROM hub.sivan.local:5000/node:18-custom
#WORKDIR /app
#COPY . .
#EXPOSE 4040
#CMD ["npm", "start"]



