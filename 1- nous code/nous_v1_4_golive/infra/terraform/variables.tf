variable "project" { type = string }
variable "region" { type = string  default = "me-south-1" }
variable "vpc_cidr" { type = string default = "10.42.0.0/16" }
variable "public_subnets" { type = list(string) default = ["10.42.1.0/24","10.42.2.0/24"] }
variable "private_subnets" { type = list(string) default = ["10.42.10.0/24","10.42.11.0/24"] }
