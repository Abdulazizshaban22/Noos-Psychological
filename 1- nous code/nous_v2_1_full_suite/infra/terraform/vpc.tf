// Example uses the community module; run `terraform init` to fetch
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "~> 5.0"
  name = "${var.project}-vpc"
  cidr = var.vpc_cidr
  azs  = ["me-south-1a", "me-south-1b"]
  public_subnets  = var.public_subnets
  private_subnets = var.private_subnets
  enable_nat_gateway = true
  single_nat_gateway = true
  tags = { Project = var.project }
}
