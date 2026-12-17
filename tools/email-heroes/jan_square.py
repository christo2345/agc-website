import cv2, headline as h
im=cv2.imread('orig/2027-01_agcflow_square_1080x1080.jpg')
h.erase(im,345,645,100,1078)
L=[[('American Graphic',h.WHITE)],[('Contractors has a',h.WHITE)],[('new name: ',h.WHITE),('AGC Flow.',h.GREEN)]]
im=h.draw(im,L,114,372,80,96)
cv2.imwrite('jan_sq_base.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,95])
